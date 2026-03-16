import requests
from bs4 import BeautifulSoup
import time
import re

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

def extract_key_phrases(text, max_phrases=3):
    """Extract the most meaningful sentences to search for."""
    sentences = [s.strip() for s in text.split('.') if len(s.strip().split()) > 8]
    # Pick sentences from different parts of the document
    if not sentences:
        return [text[:200]]
    step = max(1, len(sentences) // max_phrases)
    picked = [sentences[i] for i in range(0, min(len(sentences), max_phrases * step), step)]
    return picked[:max_phrases]

def search_duckduckgo(query, max_results=3):
    """Search DuckDuckGo and return list of {url, title} dicts."""
    try:
        query_clean = query[:120].strip()
        url = f"https://html.duckduckgo.com/html/?q={requests.utils.quote(query_clean)}"
        resp = requests.get(url, headers=HEADERS, timeout=8)
        soup = BeautifulSoup(resp.text, "html.parser")
        results = []
        for a in soup.select(".result__a")[:max_results]:
            href = a.get("href", "")
            title = a.get_text(strip=True)
            # DuckDuckGo wraps URLs — extract actual URL
            if "uddg=" in href:
                href = requests.utils.unquote(href.split("uddg=")[-1].split("&")[0])
            if href.startswith("http"):
                results.append({"url": href, "title": title})
        return results
    except Exception as e:
        return []

def fetch_page_text(url, max_chars=3000):
    """Fetch and extract clean text from a webpage."""
    try:
        resp = requests.get(url, headers=HEADERS, timeout=8, allow_redirects=True)
        if resp.status_code != 200:
            return ""
        soup = BeautifulSoup(resp.text, "html.parser")
        # Remove scripts, styles, nav
        for tag in soup(["script", "style", "nav", "footer", "header"]):
            tag.decompose()
        text = soup.get_text(separator=" ", strip=True)
        # Clean up whitespace
        text = re.sub(r'\s+', ' ', text).strip()
        return text[:max_chars]
    except:
        return ""

def live_web_search(text):
    """
    Main function: search web for key phrases from the document.
    Returns list of {url, title, fetched_text, query} dicts.
    """
    phrases = extract_key_phrases(text, max_phrases=3)
    web_results = []
    seen_urls = set()

    for phrase in phrases:
        results = search_duckduckgo(phrase, max_results=3)
        for r in results:
            if r["url"] not in seen_urls:
                seen_urls.add(r["url"])
                page_text = fetch_page_text(r["url"])
                if page_text:
                    web_results.append({
                        "url": r["url"],
                        "title": r["title"],
                        "text": page_text,
                        "query": phrase[:80]
                    })
        time.sleep(0.5)  # be polite to DDG

    return web_results