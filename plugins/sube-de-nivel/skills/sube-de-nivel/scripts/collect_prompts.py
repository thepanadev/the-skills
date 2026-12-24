#!/usr/bin/env python3
"""Collect only what the person typed, from Claude Code history or a chat export.

Reads local files, makes no network calls, and masks common secret formats.

  collect_prompts.py --days 90 --out /tmp/prompts.md
  collect_prompts.py --project my-app --limit 300
  collect_prompts.py --export conversations.json     # claude.ai or ChatGPT export
"""
import argparse
import json
import re
import sys
from datetime import datetime, timedelta, timezone
from pathlib import Path

SECRETS = [
    re.compile(r"-----BEGIN [A-Z ]*PRIVATE KEY-----.*?(?:-----END [A-Z ]*PRIVATE KEY-----|\Z)", re.S),
    re.compile(r"\b(?:sk|pk|rk)[-_][A-Za-z0-9_-]{16,}"),
    re.compile(r"\b(?:gh[pousr]_|github_pat_|glpat-|xox[abprs]-|npm_|hf_)[A-Za-z0-9_-]{10,}"),
    re.compile(r"\b(?:AKIA|ASIA)[A-Z0-9]{16}\b"),
    re.compile(r"\bAIza[A-Za-z0-9_-]{30,}"),
    re.compile(r"\beyJ[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]{8,}\.[A-Za-z0-9_-]+"),
    re.compile(r"(?<=://)[^/\s:@]+:[^/\s@]+(?=@)"),
]
ASSIGNED = re.compile(
    r"(?i)\b([\w-]*(?:password|passwd|contraseña|secret|token|api[_-]?key))(\s*[:=]\s*)(\"[^\"]+\"|'[^']+'|\S+)")
# Text that the tools add around or in place of what the person typed.
INJECTED = re.compile(r"<(system-reminder|local-command-[\w-]+|command-(?:name|message|args))>.*?</\1>", re.S)
NOT_TYPED = ("Caveat: The messages below", "[Request interrupted", "This session is being continued",
             "<task-notification", "<bash-stdout", "<bash-stderr")


def clean(text):
    text = INJECTED.sub("", text).strip()
    if not text or text.startswith(NOT_TYPED):
        return ""
    for pattern in SECRETS:
        text = pattern.sub("[masked]", text)
    return ASSIGNED.sub(r"\1\2[masked]", text)


def when(value):
    """Return an aware datetime from an ISO string or a Unix time, or None."""
    try:
        if isinstance(value, (int, float)):
            return datetime.fromtimestamp(value, timezone.utc)
        date = datetime.fromisoformat(re.sub(r"\.\d+", "", str(value)).replace("Z", "+00:00"))
        return date if date.tzinfo else date.replace(tzinfo=timezone.utc)
    except (ValueError, OSError, OverflowError):
        return None


def text_of(content):
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        return "\n".join(b if isinstance(b, str) else b.get("text") or "" for b in content
                         if isinstance(b, str) or (isinstance(b, dict) and b.get("type") == "text"))
    return ""


def from_claude_code(root, project):
    for path in sorted(root.glob("*/*.jsonl")):
        if project and project.lower() not in path.parent.name.lower():
            continue
        with path.open(encoding="utf-8", errors="replace") as lines:
            for line in lines:
                try:
                    row = json.loads(line)
                except ValueError:
                    continue
                if not isinstance(row, dict) or row.get("type") != "user":
                    continue
                if row.get("isMeta") or row.get("isSidechain") or row.get("isCompactSummary"):
                    continue
                message = row.get("message")
                if isinstance(message, dict):
                    yield when(row.get("timestamp")), path.parent.name, text_of(message.get("content"))


def from_export(path):
    data = json.loads(path.read_text(encoding="utf-8"))
    for chat in data if isinstance(data, list) else data.get("conversations", []):
        title = chat.get("name") or chat.get("title") or "untitled"
        for m in chat.get("chat_messages") or []:  # claude.ai
            if m.get("sender") == "human":
                yield when(m.get("created_at")), title, m.get("text") or text_of(m.get("content"))
        for node in (chat.get("mapping") or {}).values():  # ChatGPT
            m = node.get("message") or {}
            if (m.get("author") or {}).get("role") == "user":
                parts = (m.get("content") or {}).get("parts") or []
                yield when(m.get("create_time")), title, "\n".join(p for p in parts if isinstance(p, str))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--export", type=Path, help="conversations.json from claude.ai or ChatGPT")
    ap.add_argument("--root", type=Path, default=Path.home() / ".claude" / "projects")
    ap.add_argument("--project", help="only Claude Code projects whose folder contains this text")
    ap.add_argument("--days", type=int, help="only the last N days")
    ap.add_argument("--limit", type=int, default=400, help="keep the most recent N prompts (default 400)")
    ap.add_argument("--max-chars", type=int, default=1200, help="cut each prompt (default 1200)")
    ap.add_argument("--out", type=Path, help="write here instead of standard output")
    args = ap.parse_args()

    source = args.export or args.root
    if not source.exists():
        sys.exit(f"Not found: {source}")
    rows = from_export(args.export) if args.export else from_claude_code(args.root, args.project)

    since = datetime.now(timezone.utc) - timedelta(days=args.days) if args.days else None
    seen, kept = set(), []
    for date, place, raw in rows:
        text = clean(raw or "")
        if not text or (since and (date is None or date < since)) or (place, text) in seen:
            continue
        seen.add((place, text))
        if len(text) > args.max_chars:
            text = text[:args.max_chars] + f" [... {len(text) - args.max_chars} more characters, maybe pasted]"
        kept.append((date, place, text))

    kept.sort(key=lambda r: r[0] or datetime.min.replace(tzinfo=timezone.utc))
    total = len(kept)
    if args.limit > 0:
        kept = kept[-args.limit:]
    out = [f"# {len(kept)} prompts (of {total} found)\n"]
    for date, place, text in kept:
        out.append(f"## {date.date() if date else 'no date'} · {place}\n\n{text}\n")
    result = "\n".join(out)
    if args.out:
        args.out.touch(mode=0o600)
        args.out.write_text(result, encoding="utf-8")
        print(f"{len(kept)} prompts written to {args.out}")
    else:
        print(result)


if __name__ == "__main__":
    main()
