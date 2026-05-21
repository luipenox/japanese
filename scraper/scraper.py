import asyncio
import httpx
import os
from motor.motor_asyncio import AsyncIOMotorClient
from deep_translator import GoogleTranslator
from datetime import datetime
from bs4 import BeautifulSoup
import logging

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MONGO_URL = os.getenv("MONGO_URL", "mongodb://mongo:27017")
client = AsyncIOMotorClient(MONGO_URL)
db = client["japandb"]

translator = GoogleTranslator(source='en', target='cs')

async def update_status(status_text, current_tag=None, current_page=None, last_word=None):
    try:
        total_words = await db["global_words"].count_documents({})
        await db["scraper_status"].update_one(
            {"_id": "current_status"},
            {
                "$set": {
                    "status": status_text,
                    "current_tag": current_tag,
                    "current_page": current_page,
                    "last_word": last_word,
                    "total_words": total_words,
                    "last_update": datetime.utcnow().isoformat()
                }
            },
            upsert=True
        )
    except Exception as e:
        logger.error(f"Failed to update status: {e}")

async def fetch_example_sentence(http_client, kanji):
    try:
        headers = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"}
        url = f"https://jisho.org/search/{kanji}%20%23sentences"
        res = await http_client.get(url, timeout=15.0, headers=headers)
        soup = BeautifulSoup(res.text, 'html.parser')
        
        jp_ul = soup.find('ul', class_='japanese_sentence')
        en_span = soup.find('span', class_='english')
        
        if jp_ul and en_span:
            # CLEAN furigana
            for f in jp_ul.find_all(class_='furigana'):
                f.decompose()
            
            jp_text = jp_ul.get_text().replace("\n", "").strip()
            en_text = en_span.get_text().strip()
            return jp_text, en_text
            
    except Exception as e:
        logger.error(f"Error fetching sentence for {kanji}: {e}")
    return None, None

async def scrape_jisho():
    async with httpx.AsyncClient() as http_client:
        tags = ["common", "jlpt-n5", "jlpt-n4"]
        
        for tag in tags:
            page = 1
            while page <= 20: 
                try:
                    await update_status("active", current_tag=tag, current_page=page)
                    url = f"https://jisho.org/api/v1/search/words?keyword=%23{tag}&page={page}"
                    response = await http_client.get(url, timeout=20.0)
                    data = response.json()
                    
                    if not data.get("data"):
                        break
                    
                    for item in data["data"]:
                        japanese = item.get("japanese", [{}])[0]
                        kanji = japanese.get("word") or japanese.get("reading")
                        hiragana = japanese.get("reading")
                        
                        if kanji and hiragana:
                            existing = await db["global_words"].find_one({"kanji": kanji})
                            if not existing:
                                senses = item.get("senses", [{}])[0]
                                english_definitions = senses.get("english_definitions", [])
                                english_meaning = ", ".join(english_definitions)
                                
                                # Fetch example
                                jp_sent, en_sent = await fetch_example_sentence(http_client, kanji)
                                
                                try:
                                    # Meaning
                                    translation_text = english_meaning[:1000]
                                    czech_meaning = await asyncio.to_thread(translator.translate, text=translation_text)
                                    
                                    if jp_sent and en_sent:
                                        # Example
                                        czech_sent = await asyncio.to_thread(translator.translate, text=en_sent)
                                        context = f"{jp_sent} ({czech_sent})"
                                    else:
                                        context = "Slovníková forma (příklad nedostupný)"
                                except Exception as e:
                                    logger.error(f"Translation error: {e}")
                                    czech_meaning = english_meaning
                                    context = jp_sent if jp_sent else "Slovníková forma"
                                    
                                await db["global_words"].insert_one({
                                    "kanji": kanji,
                                    "hiragana": hiragana,
                                    "czech_meaning": czech_meaning,
                                    "context": context
                                })
                                await update_status("active", current_tag=tag, current_page=page, last_word=f"{kanji}")
                        
                        await asyncio.sleep(0.5) 
                    
                    page += 1
                except Exception as e:
                    logger.error(f"Scraper error on tag {tag} page {page}: {e}")
                    break

async def main():
    while True:
        await update_status("starting")
        await scrape_jisho()
        await update_status("resting")
        await asyncio.sleep(86400)

if __name__ == "__main__":
    asyncio.run(main())
