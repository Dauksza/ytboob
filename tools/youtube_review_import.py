"""Collect public YouTube metadata into a LOCAL human-review queue; never auto-publish.
Python 3.10+, standard library only. Keep API credentials out of Git.
"""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import re
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

SEEDS = [
    "beginner yoga instruction", "pilates workout instructor",
    "swimwear fit review", "resort wear runway full fashion show",
    "editorial fashion lookbook", "art technique documentary",
]
ID = re.compile(r"^[A-Za-z0-9_-]{11}$")
EXCLUDE = re.compile(r"\b(?:kids?|children|child|minor|teens?|porn(?:ography)?|explicit|uncensored|nude|nudity|naked|sexual|fetish|nsfw)\b", re.I)
TOPIC = re.compile(r"\b(?:yoga|pilates|stretch(?:ing)?|swimwear|swimsuit|bikini|fashion|runway|lookbook|resort wear|documentary|art technique)\b", re.I)
COST = {"search":100, "channels":1, "playlistItems":1, "videos":1}

class StopRun(Exception):
    pass

class API:
    def __init__(self, key, budget):
        self.key, self.budget, self.used = key, budget, 0
    def get(self, endpoint, **params):
        for attempt in range(4):
            cost = COST[endpoint]
            if self.used + cost > self.budget:
                raise StopRun("Configured per-run quota budget reached.")
            self.used += cost
            query = urllib.parse.urlencode(dict(params, key=self.key))
            url = "https://www.googleapis.com/youtube/v3/" + endpoint + "?" + query
            try:
                with urllib.request.urlopen(url, timeout=25) as r:
                    return json.load(r)
            except urllib.error.HTTPError as e:
                try:
                    reason = json.load(e)["error"]["errors"][0]["reason"]
                except (ValueError, KeyError, IndexError, TypeError):
                    reason = "unknown"
                if e.code in (400, 401, 403, 404) and reason not in ("rateLimitExceeded", "userRateLimitExceeded"):
                    if endpoint == "playlistItems" and e.code == 404:
                        return {}
                    raise StopRun(f"{endpoint}: HTTP {e.code}, {reason}") from None
                if e.code not in (429, 500, 502, 503, 504) and reason not in ("rateLimitExceeded", "userRateLimitExceeded"):
                    raise StopRun(f"{endpoint}: HTTP {e.code}, {reason}") from None
            except (TimeoutError, urllib.error.URLError):
                pass
            if attempt < 3:
                time.sleep(2 ** attempt)
        raise StopRun(f"{endpoint}: retries exhausted.")

def chunks(seq, n=50):
    for i in range(0, len(seq), n):
        yield seq[i:i+n]

def timestamp():
    return dt.datetime.now(dt.timezone.utc).isoformat()

def verified_row(item):
    s = item.get("status", {})
    sn = item.get("snippet", {})
    cd = item.get("contentDetails", {})
    vid = item.get("id", "")
    title = sn.get("title", "")
    text = title + " " + sn.get("description", "")
    if not ID.fullmatch(vid) or s.get("privacyStatus") != "public" or s.get("embeddable") is not True:
        return None
    if s.get("madeForKids") or s.get("selfDeclaredMadeForKids") or cd.get("contentRating", {}).get("ytRating") == "ytAgeRestricted":
        return None
    if cd.get("regionRestriction") or sn.get("liveBroadcastContent", "none") != "none":
        return None
    if EXCLUDE.search(text) or not TOPIC.search(title):
        return None
    return {"video_id":vid, "title":title, "channel_title":sn.get("channelTitle",""),
            "watch_url":"https://www.youtube.com/watch?v="+vid,
            "embed_url":"https://www.youtube-nocookie.com/embed/"+vid,
            "duration":cd.get("duration",""), "checked_at":timestamp(),
            "review_status":"pending"}

def save(path, state):
    path.parent.mkdir(parents=True, exist_ok=True)
    temp = path.with_suffix(".tmp")
    temp.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    temp.replace(path)

def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--target", type=int, default=1000)
    p.add_argument("--budget", type=int, default=5000, help="Conservative local request-cost estimate, not Google's authoritative quota.")
    p.add_argument("--max-per-channel", type=int, default=200)
    p.add_argument("--output", type=Path, default=Path("local-data/youtube-review.json"))
    p.add_argument("--refresh", action="store_true", help="Revalidate existing pending metadata; remove unavailable or expired entries.")
    a = p.parse_args()
    if min(a.target,a.budget,a.max_per_channel)<1:
        p.error("positive limits required")
    key = os.environ.get("YOUTUBE_API_KEY")
    if not key:
        p.error("Set YOUTUBE_API_KEY in your environment; never commit it.")
    api = API(key, a.budget)
    state = json.loads(a.output.read_text(encoding="utf-8")) if a.output.exists() else {"rows":{}, "playlists":[], "done":[], "cursor":{}}
    rows = state["rows"]
    cutoff = dt.datetime.now(dt.timezone.utc)-dt.timedelta(days=29)
    for vid,row in list(rows.items()):
        try:
            expired = dt.datetime.fromisoformat(row["checked_at"]) < cutoff
        except (ValueError,KeyError,TypeError):
            expired = True
        if expired:
            del rows[vid]
    save(a.output,state)
    existing = set(re.findall(r'["\x27]([A-Za-z0-9_-]{11})["\x27]', Path("src/worker.js").read_text(encoding="utf-8"))) if Path("src/worker.js").exists() else set()
    try:
        if a.refresh:
            for batch in chunks(list(rows)):
                result = api.get("videos",part="snippet,status,contentDetails",id=",".join(batch))
                valid = {r["video_id"]:r for v in result.get("items",[]) if (r:=verified_row(v))}
                for vid in batch:
                    rows.pop(vid,None)
                rows.update(valid)
                save(a.output,state)
            return
        if not state["playlists"]:
            channels = set()
            for query in SEEDS:
                result = api.get("search",part="snippet",q=query,type="channel",maxResults=25,safeSearch="strict")
                channels.update(v.get("id",{}).get("channelId") for v in result.get("items",[]) if v.get("id",{}).get("channelId"))
            for batch in chunks(sorted(channels)):
                result = api.get("channels",part="contentDetails",id=",".join(batch))
                state["playlists"].extend(v["contentDetails"]["relatedPlaylists"]["uploads"] for v in result.get("items",[]) if v.get("contentDetails",{}).get("relatedPlaylists",{}).get("uploads"))
            state["playlists"] = list(dict.fromkeys(state["playlists"]))
            save(a.output,state)
        done = set(state["done"])
        for playlist in state["playlists"]:
            if playlist in done or len(rows)>=a.target:
                continue
            cursor = state["cursor"].get(playlist,{"token":None,"count":0})
            while cursor["count"]<a.max_per_channel and len(rows)<a.target:
                params = {"part":"contentDetails","playlistId":playlist,"maxResults":min(50,a.max_per_channel-cursor["count"])}
                if cursor["token"]:
                    params["pageToken"]=cursor["token"]
                result = api.get("playlistItems",**params)
                ids = list(dict.fromkeys(v.get("contentDetails",{}).get("videoId","") for v in result.get("items",[])))
                ids = [i for i in ids if ID.fullmatch(i) and i not in rows and i not in existing]
                if ids:
                    verified = api.get("videos",part="snippet,status,contentDetails",id=",".join(ids))
                    for item in verified.get("items",[]):
                        if (r:=verified_row(item)) and len(rows)<a.target:
                            rows[r["video_id"]]=r
                cursor = {"token":result.get("nextPageToken"),"count":cursor["count"]+len(result.get("items",[]))}
                state["cursor"][playlist]=cursor
                if not cursor["token"] or cursor["count"]>=a.max_per_channel:
                    done.add(playlist)
                    state["done"]=sorted(done)
                save(a.output,state)
                if playlist in done:
                    break
    except StopRun as e:
        print(str(e),file=sys.stderr)
    finally:
        save(a.output,state)
        print(f"{len(rows)} pending review; estimated quota consumed: {api.used}; output: {a.output}")
        print("Metadata screening is not visual moderation. Review each video before publication; refresh or delete metadata within 30 days.")

if __name__=="__main__":
    main()
