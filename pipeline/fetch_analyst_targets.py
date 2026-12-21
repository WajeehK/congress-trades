"""Wall Street analyst price targets: consensus + each firm's latest target (stdlib only).

usage: python pipeline/fetch_analyst_targets.py OUT.json [EXTRA_TICKERS_COMMA]

Consensus (mean / median / high / low target, analyst count, consensus rating, current price) comes from
Yahoo Finance's public quoteSummary (financialData + price).
Each firm's individual price target comes from two public pages/feeds:
  * Yahoo Finance upgradeDowngradeHistory (firm, rating, action, current & prior target, date)
  * StockAnalysis.com analyst ratings (TipRanks data; the 8 most recent actions, which are newer than
    Yahoo's history feed). The newer action per firm wins.
Only real values returned by those sources are written; nothing is estimated or filled in.
"""
import html
import http.cookiejar
import json
import re
import sys
import time
import urllib.parse
import urllib.request
from concurrent.futures import ThreadPoolExecutor
from datetime import datetime, timezone

BASE = ["NVDA", "AAPL", "MSFT", "AMZN", "GOOGL", "META", "TSLA", "AVGO", "AMD", "PLTR", "NFLX", "JPM", "GS",
        "LLY", "UNH", "ORCL", "CRM", "INTC", "MU", "ARM", "COIN", "MSTR", "MP", "USAR"]
UA = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124 Safari/537.36"}
SOURCE = "Yahoo Finance (consensus + firm rating history) and StockAnalysis.com / TipRanks (latest firm actions)"
MAX_AGE_DAYS = 365
MAX_TICKERS = 60

FIRM_ALIASES = {
    "b of a securities": "Bank of America", "bank of america securities": "Bank of America", "bofa securities": "Bank of America",
    "j.p. morgan": "JPMorgan", "jp morgan": "JPMorgan", "jpmorgan": "JPMorgan", "j p morgan": "JPMorgan",
    "citigroup": "Citi", "citi": "Citi",
    "goldman": "Goldman Sachs", "goldman sachs": "Goldman Sachs",
    "morgan stanley": "Morgan Stanley",
    "evercore isi group": "Evercore ISI", "evercore isi": "Evercore ISI", "evercore": "Evercore ISI",
    "baird": "Baird", "robert w. baird": "Baird", "robert w baird": "Baird",
    "da davidson": "D.A. Davidson", "d.a. davidson": "D.A. Davidson",
    "stifel": "Stifel", "stifel nicolaus": "Stifel",
    "rbc capital": "RBC Capital", "rbc capital markets": "RBC Capital",
    "mizuho": "Mizuho", "mizuho securities": "Mizuho",
    "hsbc": "HSBC", "hsbc securities": "HSBC",
    "truist": "Truist", "truist securities": "Truist",
    "bmo capital": "BMO Capital", "bmo capital markets": "BMO Capital",
    "craig-hallum": "Craig-Hallum", "craig hallum": "Craig-Hallum",
    "keybanc": "KeyBanc", "keybanc capital markets": "KeyBanc",
    "truist financial": "Truist", "rosenblatt securities": "Rosenblatt", "telsey advisory group": "Telsey Advisory",
    "roth mkm": "Roth Capital", "roth capital": "Roth Capital", "citizens jmp": "Citizens", "citizens": "Citizens",
    "keefe, bruyette & woods": "KBW", "kbw": "KBW", "freedom broker": "Freedom Capital Markets",
    "northland securities": "Northland Capital Markets", "rothschild & co redburn": "Rothschild & Co Redburn",
    "ubs": "UBS", "wells fargo": "Wells Fargo", "barclays": "Barclays", "jefferies": "Jefferies",
    "wedbush": "Wedbush", "piper sandler": "Piper Sandler", "oppenheimer": "Oppenheimer", "bernstein": "Bernstein",
    "needham": "Needham", "rosenblatt": "Rosenblatt", "cantor fitzgerald": "Cantor Fitzgerald",
}


def firm_key(name):
    n = re.sub(r"\s+", " ", (name or "").strip().lower())
    return FIRM_ALIASES.get(n, (name or "").strip()).lower()


def firm_display(name):
    n = re.sub(r"\s+", " ", (name or "").strip().lower())
    return FIRM_ALIASES.get(n, (name or "").strip())


def _num(v):
    if isinstance(v, dict):
        v = v.get("raw")
    try:
        v = float(v)
    except (TypeError, ValueError):
        return None
    return v if v > 0 else None


class Yahoo:
    def __init__(self):
        self.op = urllib.request.build_opener(urllib.request.HTTPCookieProcessor(http.cookiejar.CookieJar()))
        try:
            self.op.open(urllib.request.Request("https://fc.yahoo.com", headers=UA), timeout=10)
        except Exception:
            pass
        self.crumb = self.op.open(urllib.request.Request("https://query1.finance.yahoo.com/v1/test/getcrumb", headers=UA), timeout=10).read().decode().strip()

    def summary(self, sym):
        u = (f"https://query2.finance.yahoo.com/v10/finance/quoteSummary/{urllib.parse.quote(sym)}"
             f"?modules=financialData,price,upgradeDowngradeHistory&crumb={urllib.parse.quote(self.crumb)}")
        for attempt in range(3):
            try:
                d = json.loads(self.op.open(urllib.request.Request(u, headers=UA), timeout=15).read())
                res = (d.get("quoteSummary") or {}).get("result") or []
                return res[0] if res else None
            except urllib.error.HTTPError as e:
                if e.code in (400, 404):
                    return None
                time.sleep(2 * (attempt + 1))
            except Exception:
                time.sleep(2 * (attempt + 1))
        return None


ACTION = {"up": "Upgrade", "down": "Downgrade", "init": "Initiates", "main": "Maintains", "reit": "Reiterates"}


def yahoo_firms(res):
    out = []
    for h in ((res.get("upgradeDowngradeHistory") or {}).get("history") or []):
        firm = (h.get("firm") or "").strip()
        ts = h.get("epochGradeDate")
        if not firm or not ts:
            continue
        tgt = _num(h.get("currentPriceTarget"))
        prior = _num(h.get("priorPriceTarget"))
        pta = (h.get("priceTargetAction") or "").strip()
        act = ACTION.get(h.get("action") or "", "")
        if pta in ("Raises", "Lowers") and act in ("Maintains", "Reiterates", ""):
            label = pta + " target"
        else:
            label = act or pta
        out.append({"firm": firm_display(firm), "key": firm_key(firm), "analyst": None,
                    "rating": (h.get("toGrade") or "").strip() or None,
                    "from_rating": (h.get("fromGrade") or "").strip() or None,
                    "action": label or None, "target": tgt, "prior": prior if prior != tgt else None,
                    "date": datetime.fromtimestamp(ts, timezone.utc).date().isoformat(), "ts": int(ts), "src": "Yahoo Finance"})
    return out


def _js_val(s):
    s = s.strip()
    if s in ("null", "void 0", "undefined"):
        return None
    if s in ("!0", "true"):
        return True
    if s in ("!1", "false"):
        return False
    if s.startswith('"'):
        try:
            return json.loads(s)
        except Exception:
            return s.strip('"')
    try:
        return float(s) if "." in s else int(s)
    except ValueError:
        return s


def sa_firms(sym):
    url = f"https://stockanalysis.com/stocks/{sym.lower().replace('-', '.')}/ratings/"
    req = urllib.request.Request(url, headers={**UA, "Accept": "text/html"})
    page = urllib.request.urlopen(req, timeout=20).read().decode("utf-8", "replace")
    i = page.find("ratings:[{")
    if i < 0:
        return []
    j = page.find("],meta", i)
    seg = page[i + len("ratings:"):j + 1] if j > 0 else page[i + len("ratings:"):i + 20000]
    out = []
    for obj in re.findall(r"\{((?:[^{}]|\{[^{}]*\})*)\}", seg):
        rec = {}
        for k, v in re.findall(r'(\w+):("(?:[^"\\]|\\.)*"|[^,{}]+)', obj):
            rec[k] = _js_val(v)
        firm = html.unescape(str(rec.get("firm") or "")).strip()
        date = str(rec.get("date") or "")
        if not firm or not re.fullmatch(r"\d{4}-\d{2}-\d{2}", date):
            continue
        tgt = _num(rec.get("pt_now"))
        prior = _num(rec.get("pt_old"))
        ts = int(datetime.fromisoformat(date).replace(tzinfo=timezone.utc).timestamp())
        out.append({"firm": firm_display(firm), "key": firm_key(firm), "analyst": html.unescape(str(rec.get("analyst") or "")) or None,
                    "rating": (rec.get("rating_new") or None), "from_rating": None,
                    "action": (rec.get("action_rt") or None), "target": tgt, "prior": prior if prior != tgt else None,
                    "date": date, "ts": ts, "src": "StockAnalysis / TipRanks"})
    return out


def merge_firms(yh, sa):
    """Latest action per firm. A newer action without a dollar target keeps the firm's last published target."""
    by = {}
    for r in sorted(yh + sa, key=lambda r: r["ts"]):
        k = r["key"]
        prev = by.get(k)
        if prev is None:
            by[k] = dict(r)
            continue
        if r["ts"] < prev["ts"]:
            continue
        new = dict(r)
        if new["target"] is None and prev["target"] is not None:
            new["target"] = prev["target"]
            new["target_date"] = prev.get("target_date") or prev["date"]
        by[k] = new
    cutoff = time.time() - MAX_AGE_DAYS * 86400
    rows = [r for r in by.values() if r["ts"] >= cutoff and r["target"] is not None]
    rows.sort(key=lambda r: -r["ts"])
    for r in rows:
        r.pop("key", None)
        r.pop("ts", None)
    return rows


def one(y, sym):
    res = y.summary(sym)
    if not res:
        return None
    fd = res.get("financialData") or {}
    px = res.get("price") or {}
    mean = _num(fd.get("targetMeanPrice"))
    price = _num(px.get("regularMarketPrice")) or _num(fd.get("currentPrice"))
    if mean is None or price is None:
        return None
    try:
        sa = sa_firms(sym)
    except Exception:
        sa = []
    firms = merge_firms(yahoo_firms(res), sa)
    latest = max((f["date"] for f in firms), default=None)
    n_an = fd.get("numberOfAnalystOpinions")
    n_an = n_an.get("raw") if isinstance(n_an, dict) else n_an
    return {
        "t": sym,
        "name": px.get("longName") or px.get("shortName") or sym,
        "price": round(price, 2),
        "mean": round(mean, 2),
        "median": _num(fd.get("targetMedianPrice")),
        "high": _num(fd.get("targetHighPrice")),
        "low": _num(fd.get("targetLowPrice")),
        "n": n_an,
        "rating": (fd.get("recommendationKey") or "").replace("_", " ").title() or None,
        "score": _num(fd.get("recommendationMean")),
        "up": round((mean - price) / price * 100, 1),
        "latest": latest,
        "firms": firms,
    }


def build(extra=()):
    syms = []
    for t in list(BASE) + [str(x).upper().replace("/", "-") for x in extra]:
        t = t.strip()
        if t and t not in syms and re.fullmatch(r"[A-Z][A-Z.\-]{0,5}", t) and t not in ("SPY", "QQQ"):
            syms.append(t)
    syms = syms[:MAX_TICKERS]
    y = Yahoo()
    items, errs = [], []
    with ThreadPoolExecutor(4) as ex:
        for s, r in zip(syms, ex.map(lambda s: _safe(y, s), syms)):
            if isinstance(r, Exception):
                errs.append(f"{s}: {type(r).__name__}")
            elif r:
                items.append(r)
    if not items:
        raise RuntimeError("no analyst targets fetched: " + "; ".join(errs[:5]))
    items.sort(key=lambda x: -x["up"])
    return {"updated_at": datetime.now(timezone.utc).isoformat(timespec="seconds"), "source": SOURCE,
            "note": "Consensus = average 12-month analyst price target. Firm list = each firm's latest published target (last 12 months).",
            "count": len(items), "firm_targets": sum(len(i["firms"]) for i in items), "tickers": len(syms),
            "errors": errs, "items": items}


def _safe(y, s):
    try:
        return one(y, s)
    except Exception as e:
        return e


if __name__ == "__main__":
    t0 = time.time()
    extra = sys.argv[2].split(",") if len(sys.argv) > 2 else []
    d = build(extra)
    with open(sys.argv[1] if len(sys.argv) > 1 else "analyst_targets.json", "w") as f:
        json.dump(d, f, separators=(",", ":"))
    print(f"analyst targets: {d['count']} tickers, {d['firm_targets']} firm targets, {len(d['errors'])} errors, {time.time() - t0:.1f}s")
