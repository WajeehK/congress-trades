"""Economic calendar from ForexFactory's public weekly JSON feed (stdlib only). Never invents events.

usage: python pipeline/fetch_econ_calendar.py OUT.json
"""
import json
import sys
import urllib.request
from datetime import datetime, timezone

URLS = [
    "https://nfs.faireconomy.media/ff_calendar_thisweek.json",
    "https://nfs.faireconomy.media/ff_calendar_nextweek.json",  # 404 until ForexFactory publishes next week; skipped then
]
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36",
      "Accept": "application/json"}
SOURCE = "ForexFactory economic calendar"


def _get(url):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=20) as r:
        data = json.loads(r.read())
    if not isinstance(data, list):
        raise ValueError("unexpected calendar format")
    return data


def build():
    seen, items, errors, ok = set(), [], [], 0
    for url in URLS:
        try:
            raw = _get(url)
            ok += 1
        except Exception as e:
            errors.append(f"{url.rsplit('/', 1)[-1]}: {e}")
            continue
        for x in raw:
            if not isinstance(x, dict):
                continue
            title = str(x.get("title") or "").strip()
            date = str(x.get("date") or "").strip()
            country = str(x.get("country") or "").strip()
            if not title or not date:
                continue
            try:
                ts = datetime.fromisoformat(date).timestamp()
            except ValueError:
                continue
            impact = str(x.get("impact") or "").strip().title()
            if impact not in ("High", "Medium", "Low", "Holiday"):
                impact = "Holiday" if impact == "Non-Economic" else "Low"
            key = (date, country, title)
            if key in seen:
                continue
            seen.add(key)
            items.append({"title": title, "country": country, "date": date, "impact": impact,
                          "forecast": str(x.get("forecast") or "").strip(), "previous": str(x.get("previous") or "").strip(),
                          "_ts": ts})
    if not ok or not items:
        raise RuntimeError("economic calendar unavailable: " + "; ".join(errors))
    items.sort(key=lambda i: (i["_ts"], i["country"], i["title"]))
    for i in items:
        del i["_ts"]
    return {"updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "source": SOURCE,
            "note": ("partial: " + "; ".join(errors)) if errors else "", "count": len(items), "items": items}


if __name__ == "__main__":
    out = build()
    if len(sys.argv) > 1:
        with open(sys.argv[1], "w") as f:
            json.dump(out, f, separators=(",", ":"))
    print(f"econ calendar: {out['count']} events {out['note']}")
