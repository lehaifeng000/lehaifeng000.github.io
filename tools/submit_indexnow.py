"""Notify IndexNow about published blog URLs."""

import argparse
import json
import re
from urllib.parse import urlsplit
from urllib.request import Request, urlopen
from xml.etree import ElementTree as ET

from sync_search import ROOT, SITE, SITEMAP_NAMESPACE

ENDPOINT = "https://api.indexnow.org/indexnow"
HOST = urlsplit(SITE).netloc


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("urls", nargs="*", help="Published canonical URLs to notify")
    parser.add_argument("--all", action="store_true", help="Notify all URLs from the live sitemap")
    args = parser.parse_args()
    if args.all == bool(args.urls):
        parser.error("choose --all or provide at least one canonical URL")

    key_files = [path for path in ROOT.glob("*.txt") if re.fullmatch(r"[0-9a-f]{32}", path.stem)]
    if len(key_files) != 1:
        parser.exit(1, "Expected one IndexNow verification file in the site root.\n")

    key = key_files[0].stem
    key_url = f"{SITE}/{key_files[0].name}"
    try:
        with urlopen(key_url, timeout=15) as response:
            if response.read().decode("utf-8").strip() != key:
                parser.exit(1, "The live IndexNow verification file does not match.\n")

        with urlopen(f"{SITE}/sitemap.xml", timeout=15) as response:
            sitemap = ET.fromstring(response.read())
        published = {
            node.text
            for node in sitemap.findall("s:url/s:loc", {"s": SITEMAP_NAMESPACE})
            if node.text and node.text.startswith(SITE + "/")
        }
        if not published:
            parser.exit(1, "The live sitemap contains no canonical blog URLs.\n")

        urls = sorted(published) if args.all else list(dict.fromkeys(args.urls))
        unlisted = set(urls) - published
        if unlisted:
            parser.exit(1, "URLs missing from the live sitemap: " + ", ".join(sorted(unlisted)) + "\n")

        payload = {"host": HOST, "key": key, "keyLocation": key_url, "urlList": urls}
        request = Request(
            ENDPOINT,
            data=json.dumps(payload).encode("utf-8"),
            headers={"Content-Type": "application/json; charset=utf-8"},
            method="POST",
        )
        with urlopen(request, timeout=25) as response:
            status = response.status
    except (OSError, ValueError, ET.ParseError) as error:
        parser.exit(1, f"IndexNow submission failed: {error}\n")

    if status == 200:
        print(f"IndexNow accepted {len(urls)} URLs (HTTP 200).")
    elif status == 202:
        print(f"IndexNow received {len(urls)} URLs (HTTP 202). Key validation is pending.")
    else:
        parser.exit(1, f"Unexpected IndexNow response: HTTP {status}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
