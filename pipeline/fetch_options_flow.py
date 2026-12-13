"""Notable call & put activity from Yahoo Finance's public options chains (stdlib only).

usage: python pipeline/fetch_options_flow.py OUT.json [CONGRESS_TICKERS_COMMA]
"""
import http.cookiejar
import json
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

BASE = ["NVDA", "TSLA", "AAPL", "MSFT", "META", "AMZN", "GOOGL", "AMD", "PLTR", "SPY", "QQQ", "AVGO",
        "NFLX", "COIN", "MSTR", "JPM", "ORCL", "SMCI", "INTC", "MU"]
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
NOTE = "Notable call & put activity ranked by estimated contract volume × last price (updated on each refresh; not a paid real-time OPRA tape)."
MIN_PREMIUM = 25000
MAX_ITEMS = 120


def _opener():
    op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
    try:
        op.open(urllib.request.Request("https://fc.yahoo.com", headers=UA), timeout=10)
    except Exception:
        pass  # fc.yahoo.com answers 404 but still sets the cookie
    crumb = op.open(urllib.request.Request("https://query1.finance.yahoo.com/v1/test/getcrumb", headers=UA), timeout=10).read().decode().strip()
    return op, crumb


def _chain(op, crumb, sym):
    u = f"https://query2.finance.yahoo.com/v7/finance/options/{sym}?crumb={urllib.parse.quote(crumb)}"
    d = json.loads(op.open(urllib.request.Request(u, headers=UA), timeout=12).read())
    res = (d.get("optionChain") or {}).get("result") or []
    return res[0] if res else None


def _rows(sym, res, cong):
    out = []
    px = (res.get("quote") or {}).get("regularMarketPrice")
    for o in res.get("options") or []:
        for side, key in (("CALL", "calls"), ("PUT", "puts")):
            for c in o.get(key) or []:
                v, p = c.get("volume") or 0, c.get("lastPrice") or 0
                if v <= 0 or p <= 0 or (c.get("lastTradeDate") or 0) < time.time() - 5 * 86400:
                    continue  # skip stale prints (volume carried over from an old session)
                val = round(v * p * 100)
                if val < MIN_PREMIUM:
                    continue
                oi = c.get("openInterest") or 0
                out.append({"t": sym, "s": side, "k": c.get("strike"),
                            "exp": datetime.fromtimestamp(c.get("expiration", 0), timezone.utc).date().isoformat(),
                            "p": p, "v": int(v), "oi": int(oi), "vo": round(v / oi, 2) if oi > 0 else None, "val": val,
                            "iv": round((c.get("impliedVolatility") or 0) * 100, 1), "ts": int(c.get("lastTradeDate") or 0),
                            "u": px, "itm": bool(c.get("inTheMoney")), "cong": sym in cong})
    return out


def build(cong_top=(), cong_all=()):
    import urllib.parse  # noqa: F401
    syms = list(dict.fromkeys(BASE + [t for t in cong_top if t]))[:28]
    cong = set(cong_all) | set(cong_top)
    op, crumb = _opener()
    items, errs = [], 0

    def one(s):
        try:
            r = _chain(op, crumb, s)
            return _rows(s, r, cong) if r else []
        except Exception:
            return None
    with ThreadPoolExecutor(8) as ex:
        for rs in ex.map(one, syms):
            if rs is None:
                errs += 1
            else:
                items += rs
    if not items:
        raise RuntimeError(f"no options rows ({errs} errors)")
    items.sort(key=lambda x: -x["val"])
    items = items[:MAX_ITEMS]
    items.sort(key=lambda x: -x["ts"])
    return {"updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "source": "Yahoo Finance options chains",
            "note": NOTE, "count": len(items), "tickers": len(syms), "errors": errs, "items": items}


if __name__ == "__main__":
    import urllib.parse  # noqa: F401
    t0 = time.time()
    top = sys.argv[2].split(",") if len(sys.argv) > 2 else []
    d = build(top, top)
    open(sys.argv[1] if len(sys.argv) > 1 else "options_flow.json", "w").write(json.dumps(d, separators=(",", ":")))
    print(f"options flow: {d['count']} rows from {d['tickers']} tickers, {d['errors']} errors, {time.time() - t0:.1f}s")
    for x in d["items"][:3]:
        print(x)
