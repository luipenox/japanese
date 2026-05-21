import asyncio
import httpx
from bs4 import BeautifulSoup
from deep_translator import GoogleTranslator
from motor.motor_asyncio import AsyncIOMotorClient
import os

MONGO_URL = os.getenv("MONGO_URL", "mongodb://mongo:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client["japandb"]
translator = GoogleTranslator(source='en', target='cs')

async def fetch_example_sentence(client, kanji):
    try:
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"}
        url = f"https://jisho.org/search/{kanji}%20%23sentences"
        res = await client.get(url, timeout=15.0, headers=headers)
        soup = BeautifulSoup(res.text, 'html.parser')
        
        # Jisho sentences: ul class japanese_sentence contains the words
        # and span class english contains the translation
        sentence_li = soup.find('li', class_='entry sentence')
        if sentence_li:
            jp_ul = sentence_li.find('ul', class_='japanese_sentence')
            en_span = sentence_li.find('span', class_='english')
            
            if jp_ul and en_span:
                # Remove furigana (rt tags) to avoid "SonaSonaete" duplication
                for rt in jp_ul.find_all('rt'):
                    rt.decompose()
                jp_text = jp_ul.get_text().replace("\n", "").strip()
                en_text = en_span.get_text().strip()
                return jp_text, en_text
    except Exception as e:
        print(f"Error for {kanji}: {e}")
    return None, None

async def migrate():
    async with httpx.AsyncClient() as http_client:
        cursor = db["global_words"].find()
        async for word in cursor:
            kanji = word["kanji"]
            # Only update if it contains old-style context or placeholder
            if "jlpt" in word.get("context", "") or "Ověřeno" in word.get("context", "") or "Příklad nenalezen" in word.get("context", ""):
                print(f"Updating {kanji}...")
                jp, en = await fetch_example_sentence(http_client, kanji)
                if jp and en:
                    try:
                        cz = translator.translate(en)
                        new_context = f"{jp} ({cz})"
                    except:
                        new_context = f"{jp} ({en})"
                else:
                    new_context = "Slovníková forma (příklad nedostupný)"
                
                await db["global_words"].update_one({"_id": word["_id"]}, {"$set": {"context": new_context}})
                await asyncio.sleep(1) # Be nice to Jisho

if __name__ == "__main__":
    asyncio.run(migrate())
