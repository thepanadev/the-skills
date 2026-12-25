#!/usr/bin/env python3
"""Turn an index of rungs (JSON) into the staircase page. No network, no dependencies.

    python3 build_index.py index.json --out index.html
"""
import argparse
import html
import json
import sys
from pathlib import Path

TEMPLATE = Path(__file__).resolve().parent.parent / "assets" / "stairs.html"
STATUSES = {"ahead", "offered", "tried", "owned"}
# What fits in one phone screen without scrolling
ROOM = {"name": 32, "controls": 190, "prompt": 240, "check": 100, "evidence": 130}
MAX_RUNGS, MAX_TOPICS = 5, 7
REQUIRED = ("id", "topic", "name", "controls", "prompt", "check")


def problems(data):
    out = []
    if not data.get("title"):
        out.append("missing title")
    topics = [t.get("id") for t in data.get("topics", [])]
    rungs = data.get("rungs", [])
    ids = [r.get("id") for r in rungs]
    if not rungs:
        return out + ["no rungs"]
    for name, values in (("topic", topics), ("rung", ids)):
        for v in {v for v in values if values.count(v) > 1}:
            out.append(f"repeated {name} id: {v}")
    for r in rungs:
        who = r.get("id") or r.get("name") or "?"
        out += [f"{who}: missing {k}" for k in REQUIRED if not r.get(k)]
        if r.get("topic") not in [*topics, "top"]:
            out.append(f"{who}: unknown topic {r.get('topic')}")
        if r.get("status", "ahead") not in STATUSES:
            out.append(f"{who}: unknown status {r.get('status')}")
        out += [f"{who}: needs unknown rung {q}" for q in r.get("needs", []) if q not in ids]
        source = r.get("source")
        if source and not (source.get("name") and str(source.get("url", "")).startswith("https://")):
            out.append(f"{who}: source needs a name and an https url")
    for t in topics:
        if not any(r.get("topic") == t for r in rungs):
            out.append(f"topic without rungs: {t}")
    if not out and (loop := find_loop({r["id"]: r.get("needs", []) for r in rungs})):
        out.append("rungs that need each other: " + " > ".join(loop))
    return out


def find_loop(needs):
    done = set()

    def visit(i, path):
        if i in path:
            return path[path.index(i):] + [i]
        if i in done:
            return None
        for q in needs[i]:
            if loop := visit(q, path + [i]):
                return loop
        done.add(i)
        return None

    return next((loop for i in needs if (loop := visit(i, []))), None)


def tight(data):
    rungs = data["rungs"]
    out = [f"{r['id']}: {k} has {len(r[k])} characters, over {most}"
           for r in rungs for k, most in ROOM.items() if len(r.get(k) or "") > most]
    for t in data["topics"]:
        if (n := sum(r["topic"] == t["id"] for r in rungs)) > MAX_RUNGS:
            out.append(f"{t['id']}: {n} rungs, over {MAX_RUNGS}")
    if len(data["topics"]) > MAX_TOPICS:
        out.append(f"{len(data['topics'])} topics, over {MAX_TOPICS}")
    return out


def build(data):
    # "<" is escaped so that no text can close the script tag that carries the data
    payload = json.dumps(data, ensure_ascii=False).replace("<", "\\u003c")
    page = TEMPLATE.read_text(encoding="utf-8")
    return page.replace("__TITLE__", html.escape(data["title"]), 1).replace("__DATA__", payload, 1)


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("index", type=Path)
    ap.add_argument("--out", type=Path, default=Path("index.html"))
    args = ap.parse_args()
    data = json.loads(args.index.read_text(encoding="utf-8"))
    if found := problems(data):
        sys.exit("The index has problems:\n- " + "\n- ".join(found))
    args.out.write_text(build(data), encoding="utf-8")
    print(f"{args.out}: {len(data['rungs'])} rungs in {len(data['topics'])} topics")
    if long := tight(data):
        print("Too long for one phone screen:\n- " + "\n- ".join(long))


if __name__ == "__main__":
    main()
