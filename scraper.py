import os
import datetime
import feedparser
import trafilatura
import requests
from bs4 import BeautifulSoup
from dotenv import load_dotenv
from supabase import create_client, Client

load_dotenv()

SUPABASE_URL = os.getenv("SUPABASE_URL") or os.getenv("EXPO_PUBLIC_SUPABASE_URL")
SUPABASE_KEY = os.getenv("SUPABASE_KEY") or os.getenv("EXPO_PUBLIC_SUPABASE_ANON_KEY")

if not SUPABASE_URL or not SUPABASE_KEY:
    raise ValueError("SUPABASE_URL veya SUPABASE_KEY bulunamadı. .env dosyasını veya GitHub Secrets ayarlarını kontrol et.")

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

TODAY = datetime.date.today().isoformat()

def extract_clean_text(url: str) -> str:
    downloaded = trafilatura.fetch_url(url)
    if not downloaded:
        return ""
    text = trafilatura.extract(
        downloaded,
        include_comments=False,
        include_tables=False,
        no_fallback=False,
    )
    return text.strip() if text else ""


def save_article(author_name: str, newspaper: str, title: str, url: str, content: str):
    if not content or len(content) < 100:
        return
    data = {
        "author_name": author_name.strip(),
        "newspaper": newspaper.strip(),
        "title": title.strip(),
        "content": content,
        "published_date": TODAY,
        "url": url.strip(),
    }
    try:
        supabase.table("articles").upsert(data, on_conflict="url").execute()
    except Exception as e:
        print(f"Hata ({url}): {e}")


def fetch_rss_source(newspaper: str, rss_url: str, limit: int = 15):
    feed = feedparser.parse(rss_url)
    for entry in feed.entries[:limit]:
        url = entry.get("link", "")
        if not url:
            continue
        title = entry.get("title", "Başlıksız")
        author = entry.get("author", newspaper)
        content = extract_clean_text(url)
        save_article(author, newspaper, title, url, content)


def fetch_html_authors_page(newspaper: str, page_url: str, card_selector: str, base_url: str, limit: int = 15):
    headers = {"User-Agent": "Mozilla/5.0"}
    resp = requests.get(page_url, headers=headers, timeout=15)
    if resp.status_code != 200:
        return
    soup = BeautifulSoup(resp.text, "html.parser")
    cards = soup.select(card_selector)[:limit]
    for card in cards:
        href = card.get("href", "")
        if not href:
            continue
        url = href if href.startswith("http") else f"{base_url.rstrip('/')}/{href.lstrip('/')}"
        text_parts = [t.strip() for t in card.stripped_strings]
        author = text_parts[0] if len(text_parts) > 0 else newspaper
        title = text_parts[1] if len(text_parts) > 1 else "Başlıksız"
        content = extract_clean_text(url)
        save_article(author, newspaper, title, url, content)
        import requests

def send_push_notifications(supabase_url, supabase_key, title, body):
    headers = {
        "apikey": supabase_key,
        "Authorization": f"Bearer {supabase_key}",
    }
    res = requests.get(
        f"{supabase_url}/rest/v1/push_tokens?select=token",
        headers=headers,
        timeout=15,
    )
    if res.status_code != 200:
        return

    tokens = [row["token"] for row in res.json() if row.get("token")]
    if not tokens:
        return

    messages = [
        {
            "to": token,
            "sound": "default",
            "title": title,
            "body": body,
        }
        for token in tokens
    ]

    for i in range(0, len(messages), 100):
        chunk = messages[i : i + 100]
        requests.post(
            "https://exp.host/--/api/v2/push/send",
            json=chunk,
            headers={
                "Accept": "application/json",
                "Content-Type": "application/json",
            },
            timeout=15,
        )


def main():
    rss_sources = [
        ("Gazete Duvar", "https://www.gazeteduvar.com.tr/export/rss?kategori=yazarlar"),
    ]
    for name, rss_url in rss_sources:
        fetch_rss_source(name, rss_url, limit=15)


if __name__ == "__main__":
    main()