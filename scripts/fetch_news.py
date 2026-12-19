#!/usr/bin/env python3
"""Collect WoW: Forever news from public RSS/Atom feeds into news.json.

Runs on a schedule in GitHub Actions (see .github/workflows/news.yml).
Standard library only. Each source lists candidate feed URLs; the first
one that answers with a parsable feed is used. A source that fails keeps
its items from the previous news.json so one bad fetch never empties the page.
"""
import hashlib, html, io, json, os, re, sys, urllib.parse, urllib.request
from datetime import datetime, timedelta, timezone
from email.utils import parsedate_to_datetime
from xml.etree import ElementTree as ET

UA = "Mozilla/5.0 (compatible; WoWForeverGuideNews/1.0; +https://bushmage.github.io/The-WoW-Forever-Guide/)"
FOREVER = re.compile(r"\bforever\b", re.I)

# only=None keeps every item; otherwise an item must match (title, category or link)
SOURCES = [
    {"id": "wowhead", "name": "Wowhead", "home": "https://www.wowhead.com/forever/news",
     "feeds": ["https://www.wowhead.com/news/rss/forever", "https://www.wowhead.com/news/rss/all"],
     "only": "category"},
    {"id": "icyveins", "name": "Icy Veins", "home": "https://www.icy-veins.com/wow-forever/",
     "feeds": ["https://wp-prod.icy-veins.com/category/wow-forever/feed/",
               "https://www.icy-veins.com/wow-forever/news/rss",
               "https://wp-prod.icy-veins.com/feed/"],
     "only": "any"},
    {"id": "tavern", "name": "Warcraft Tavern", "home": "https://www.warcrafttavern.com/forever/news/",
     "feeds": ["https://www.warcrafttavern.com/forever/news/feed/", "https://www.warcrafttavern.com/feed/"],
     "only": "any"},
    {"id": "reddit", "name": "Reddit", "home": "https://www.reddit.com/r/classicwow/",
     "feeds": ["https://www.reddit.com/r/classicwow/search.rss?q=forever&restrict_sr=1&sort=new",
               "https://old.reddit.com/r/classicwow/search.rss?q=forever&restrict_sr=1&sort=new",
               "https://www.reddit.com/r/classicwow/.rss"],
     "only": "any"},
]
PER_SOURCE, TOTAL = 25, 120
KEEP_DAYS = 14  # saved items from a source that fails are dropped after this


def get(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/rss+xml, application/atom+xml, application/xml, text/xml"})
    with urllib.request.urlopen(req, timeout=25) as r:
        return r.read(3_000_000)


def text(s, n=None):
    s = re.sub(r"<[^>]+>", " ", s or "")
    s = re.sub(r"\s+", " ", html.unescape(s)).strip()
    if n and len(s) > n:
        s = s[:n].rsplit(" ", 1)[0].rstrip(",.;:") + "…"
    return s


def when(s):
    if not s:
        return None
    try:
        d = parsedate_to_datetime(s)
    except Exception:
        try:
            d = datetime.fromisoformat(s.strip().replace("Z", "+00:00"))
        except Exception:
            return None
    if d.tzinfo is None:
        d = d.replace(tzinfo=timezone.utc)
    return d.astimezone(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")


def local(tag):
    return tag.rsplit("}", 1)[-1]


def parse(raw):
    root = ET.fromstring(raw)
    out = []
    entries = [e for e in root.iter() if local(e.tag) in ("item", "entry")]
    for e in entries:
        f = {"cats": []}
        for c in e:
            k = local(c.tag)
            if k == "title":
                f["t"] = text(c.text)
            elif k == "link":
                f.setdefault("u", (c.get("href") or c.text or "").strip())
            elif k in ("pubDate", "published", "updated", "date"):
                f.setdefault("d", when(c.text))
            elif k in ("description", "summary", "content", "encoded"):
                if not f.get("x"):
                    f["x"] = re.sub(r"\s*(Continue reading|Read more)\s*[»…]*\s*$", "", text(c.text, 340), flags=re.I)
            elif k == "category":
                f["cats"].append((c.get("term") or c.text or "").strip())
        if f.get("t") and f.get("u", "").startswith("http"):
            out.append(f)
    if not out:
        raise ValueError("no entries")
    return out


def keep(src, it):
    rule = src["only"]
    if rule is None:
        return True
    if rule == "category":
        return any(FOREVER.search(c) for c in it["cats"])
    return any(FOREVER.search(v) for v in [it["t"], it["u"], *it["cats"]])


THUMB_DIR, THUMB_W, THUMB_H, THUMB_TRIES = "thumbs", 320, 180, 40
OG = re.compile(r'<meta[^>]+(?:property|name)=["\'](?:og:image(?::secure_url)?|twitter:image)["\'][^>]*>', re.I)
CONTENT = re.compile(r'content=["\']([^"\']+)["\']', re.I)


def og_image(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA.replace("WoWForeverGuideNews/1.0", "Mozilla/5.0"), "Accept": "text/html"})
    with urllib.request.urlopen(req, timeout=20) as r:
        page = r.read(800_000).decode("utf-8", "replace")
    for tag in OG.findall(page):
        m = CONTENT.search(tag)
        if m:
            return urllib.parse.urljoin(url, html.unescape(m.group(1)).strip())
    return None


def save_thumb(img_url, path):
    from PIL import Image  # installed by the workflow
    req = urllib.request.Request(img_url, headers={"User-Agent": UA, "Accept": "image/*"})
    with urllib.request.urlopen(req, timeout=20) as r:
        data = r.read(8_000_000)
    im = Image.open(io.BytesIO(data)).convert("RGB")
    scale = max(THUMB_W / im.width, THUMB_H / im.height)
    im = im.resize((max(THUMB_W, round(im.width * scale)), max(THUMB_H, round(im.height * scale))), Image.LANCZOS)
    left, top = (im.width - THUMB_W) // 2, (im.height - THUMB_H) // 2
    im.crop((left, top, left + THUMB_W, top + THUMB_H)).save(path, "WEBP", quality=72, method=6)


def add_thumbs(items, missing):
    os.makedirs(THUMB_DIR, exist_ok=True)
    tries = 0
    for i in items:
        key = hashlib.sha1(i["u"].encode()).hexdigest()[:12]
        path = f"{THUMB_DIR}/{key}.webp"
        if os.path.exists(path):
            i["img"] = path
            continue
        i.pop("img", None)
        if key in missing or tries >= THUMB_TRIES:
            continue
        tries += 1
        try:
            src = og_image(i["u"])
            if not src:
                raise ValueError("no preview image")
            save_thumb(src, path)
            i["img"] = path
        except Exception as e:
            missing.add(key)
            print("thumb", i["u"][:80], type(e).__name__, str(e)[:60], file=sys.stderr)
    keep = {i["img"] for i in items if i.get("img")}
    for f in os.listdir(THUMB_DIR):
        if f.endswith(".webp") and f"{THUMB_DIR}/{f}" not in keep:
            os.remove(f"{THUMB_DIR}/{f}")
    live = {hashlib.sha1(i["u"].encode()).hexdigest()[:12] for i in items}
    return sorted(missing & live)


def main(path):
    try:
        old = json.load(open(path))
    except Exception:
        old = {"items": []}
    items, status = [], []
    for src in SOURCES:
        got, used, err = None, None, ""
        for url in src["feeds"]:
            try:
                got = [i for i in parse(get(url)) if keep(src, i)]
                used = url
                if got:
                    break
            except Exception as e:  # try the next candidate
                err = f"{type(e).__name__}: {str(e)[:80]}"
        if got:
            for i in got[:PER_SOURCE]:
                items.append({"t": i["t"], "u": i["u"], "s": src["id"], "d": i.get("d"), "x": i.get("x", "")})
            status.append({"id": src["id"], "name": src["name"], "home": src["home"], "ok": True, "n": len(got[:PER_SOURCE]), "feed": used})
        else:
            cutoff = (datetime.now(timezone.utc) - timedelta(days=KEEP_DAYS)).strftime("%Y-%m-%dT%H:%M:%SZ")
            prev = [i for i in old.get("items", []) if i.get("s") == src["id"] and (i.get("d") or "") >= cutoff]
            items.extend(prev)
            status.append({"id": src["id"], "name": src["name"], "home": src["home"], "ok": False, "n": len(prev), "err": err or "nothing about Forever"})
        print(src["name"], status[-1], file=sys.stderr)
    seen, uniq = set(), []
    for i in sorted(items, key=lambda i: i.get("d") or "", reverse=True):
        key = re.sub(r"\W+", "", i["t"].lower())[:60]
        if i["u"] in seen or key in seen:
            continue
        seen.update([i["u"], key])
        uniq.append(i)
    uniq = uniq[:TOTAL]
    try:
        nothumb = add_thumbs(uniq, set(old.get("nothumb", [])))
    except Exception as e:  # thumbnails are a bonus; never block the news
        print("thumbnails skipped:", e, file=sys.stderr)
        nothumb = old.get("nothumb", [])
    data = {"updated": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "sources": status, "items": uniq, "nothumb": nothumb}
    if not any(s["ok"] for s in status) and old.get("items"):
        print("every source failed; keeping the old file", file=sys.stderr)
        return
    with open(path, "w") as f:
        json.dump(data, f, ensure_ascii=False, separators=(",", ":"))


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else "news.json")
