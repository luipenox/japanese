import asyncio
import httpx
from bs4 import BeautifulSoup

async def test():
    kanji = "学校"
    headers = {"User-Agent": "Mozilla/5.0"}
    async with httpx.AsyncClient() as client:
        url = f"https://jisho.org/search/{kanji}%20%23sentences"
        res = await client.get(url, timeout=15.0, headers=headers)
        soup = BeautifulSoup(res.text, 'html.parser')
        
        # Jisho structure for sentences
        # The sentence is in a ul.japanese_sentence
        # Inside the ul, there are multiple li elements.
        # Each li element can have a span class="furigana" and a span class="unlinked"
        
        jp_ul = soup.find('ul', class_='japanese_sentence')
        if jp_ul:
            # We want the main text, usually in li tags or spans
            # Let's see how BeautifulSoup .get_text() handles this
            # Actually, to get the "clean" Japanese without furigana:
            # We need to REMOVE the class="furigana" spans
            for furigana in jp_ul.find_all(class_='furigana'):
                 furigana.decompose()
            
            clean_jp = jp_ul.get_text().replace("\n", "").strip()
            print(f"Clean JP: {clean_jp}")
            
            en_span = soup.find('span', class_='english')
            if en_span:
                print(f"EN: {en_span.get_text().strip()}")

if __name__ == "__main__":
    asyncio.run(test())
