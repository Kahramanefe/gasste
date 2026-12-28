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
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36"
}


def parse_entry_date(entry) -> str:
    parsed = entry.get("published_parsed") or entry.get("updated_parsed")
    if parsed:
        return datetime.date(*parsed[:3]).isoformat()
    return TODAY


def extract_clean_text(url: str) -> str:
    try:
        downloaded = trafilatura.fetch_url(url)
        if not downloaded:
            resp = requests.get(url, headers=HEADERS, timeout=15)
            if resp.status_code != 200:
                return ""
            downloaded = resp.text
        text = trafilatura.extract(
            downloaded,
            include_comments=False,
            include_tables=False,
            no_fallback=False,
        )
        return text.strip() if text else ""
    except Exception:
        return ""


def save_article(author_name: str, newspaper: str, title: str, url: str, content: str, published_date: str = TODAY):
    if not content or len(content) < 100:
        return None
    clean_url = url.strip()
    try:
        existing = supabase.table("articles").select("id").eq("url", clean_url).limit(1).execute()
        if existing.data:
            return None

        data = {
            "author_name": (author_name or newspaper).strip(),
            "newspaper": newspaper.strip(),
            "title": (title or "Başlıksız").strip(),
            "content": content,
            "published_date": published_date,
            "url": clean_url,
        }
        supabase.table("articles").insert(data).execute()
        return data
    except Exception as e:
        print(f"Hata ({clean_url}): {e}")
        return None


def fetch_rss_source(newspaper: str, rss_url: str, limit: int = 15):
    print(f"[RSS] {newspaper} taranıyor...")
    inserted = []
    try:
        resp = requests.get(rss_url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            print(f"  -> Atlandı (HTTP {resp.status_code})")
            return []
        feed = feedparser.parse(resp.content)
        for entry in feed.entries[:limit]:
            url = entry.get("link", "")
            if not url:
                continue
            title = entry.get("title", "Başlıksız")
            author = entry.get("author", newspaper)
            pub_date = parse_entry_date(entry)
            content = extract_clean_text(url)
            saved = save_article(author, newspaper, title, url, content, pub_date)
            if saved:
                inserted.append(saved)
    except Exception as e:
        print(f"  -> RSS Hatası ({newspaper}): {e}")
    print(f"  -> {len(inserted)} yeni yazı eklendi.")
    return inserted


def fetch_html_authors_page(newspaper: str, page_url: str, base_url: str, link_keyword: str = "yazarlar", limit: int = 10):
    print(f"[HTML] {newspaper} taranıyor...")
    inserted = []
    seen = set()
    try:
        resp = requests.get(page_url, headers=HEADERS, timeout=15)
        if resp.status_code != 200:
            print(f"  -> Atlandı (HTTP {resp.status_code})")
            return []
        soup = BeautifulSoup(resp.text, "html.parser")
        for a in soup.find_all("a", href=True):
            href = a["href"].strip()
            if link_keyword not in href or href in ("#", "/"):
                continue
            url = href if href.startswith("http") else f"{base_url.rstrip('/')}/{href.lstrip('/')}"
            # Sadece detay yazı linklerini al (yazar liste/kök sayfalarını atla)
            path_parts = [p for p in url.replace("https://", "").replace("http://", "").split("/") if p]
            if len(path_parts) < 3 or url in seen:
                continue
            seen.add(url)

            text_parts = [t.strip() for t in a.stripped_strings if len(t.strip()) > 2]
            if len(text_parts) < 2:
                title = text_parts[0] if text_parts else ""
                author = newspaper
            else:
                author = text_parts[0]
                title = text_parts[1]

            if len(title) < 12:
                continue

            content = extract_clean_text(url)
            saved = save_article(author, newspaper, title, url, content, TODAY)
            if saved:
                inserted.append(saved)
            if len(inserted) >= limit:
                break
    except Exception as e:
        print(f"  -> HTML Hatası ({newspaper}): {e}")
    print(f"  -> {len(inserted)} yeni yazı eklendi.")
    return inserted


def send_push_notifications(supabase_url, supabase_key, title, body):
    headers = {
        "apikey": supabase_key,
        "Authorization": f"Bearer {supabase_key}",
    }
    try:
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
    except Exception as e:
        print(f"Bildirim hatası: {e}")


def main():
    # RSS tabanlı kaynaklar
    rss_sources = [
        ("Sabah", "https://www.sabah.com.tr/rss/yazarlar.xml"),
        ("Yeni Şafak", "https://www.yenisafak.com/rss?xml=yazarlar"),
        ("Takvim", "https://www.takvim.com.tr/rss/yazarlar.xml"),
        ("Hürriyet", "https://www.hurriyet.com.tr/rss/gundem"),
        ("Cumhuriyet", "https://www.cumhuriyet.com.tr/rss"),
    ]

    # HTML / Yazarlar sayfası tabanlı kaynaklar (toplam 15 gazete/site)
    html_sources = [
        ("Sözcü", "https://www.sozcu.com.tr/yazarlar/", "https://www.sozcu.com.tr", "yazarlar"),
        ("Milliyet", "https://www.milliyet.com.tr/yazarlar/", "https://www.milliyet.com.tr", "yazarlar"),
        ("T24", "https://t24.com.tr/yazarlar", "https://t24.com.tr", "yazarlar"),
        ("BirGün", "https://www.birgun.net/yazarlar", "https://www.birgun.net", "makale"),
        ("Karar", "https://www.karar.com/yazarlar", "https://www.karar.com", "yazarlar"),
        ("Habertürk", "https://www.haberturk.com/yazarlar", "https://www.haberturk.com", "yazarlar"),
        ("Akşam", "https://www.aksam.com.tr/yazarlar/", "https://www.aksam.com.tr", "yazarlar"),
        ("Türkiye", "https://www.turkiyegazetesi.com.tr/yazarlar", "https://www.turkiyegazetesi.com.tr", "yazarlar"),
        ("Posta", "https://www.posta.com.tr/yazarlar", "https://www.posta.com.tr", "yazarlar"),
        ("Diken", "https://www.diken.com.tr/kategori/yazarlar/", "https://www.diken.com.tr", "diken.com.tr"),
    ]

    new_articles = []

    for name, rss_url in rss_sources:
        new_articles.extend(fetch_rss_source(name, rss_url, limit=12))

    for name, page_url, base_url, keyword in html_sources:
        new_articles.extend(fetch_html_authors_page(name, page_url, base_url, keyword, limit=8))

    print(f"\nToplam eklenen yeni yazı sayısı: {len(new_articles)}")

    if len(new_articles) == 1:
        art = new_articles[0]
        send_push_notifications(
            SUPABASE_URL,
            SUPABASE_KEY,
            f"{art['newspaper']} • Yeni Yazı",
            art["title"],
        )
    elif len(new_articles) > 1:
        send_push_notifications(
            SUPABASE_URL,
            SUPABASE_KEY,
            "Gasste • Yeni Yazılar",
            f"{len(new_articles)} yeni köşe yazısı eklendi.",
        )


if __name__ == "__main__":
    main()