#!/usr/bin/env python3
"""No-cache HTTP server bound to for local preview: every reload gets the latest files."""
import argparse
import functools
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def log_message(self, fmt, *args):
        pass


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--port", type=int, default=4319)
    ap.add_argument("--bind", default="127.0.0.1")
    ap.add_argument("--dir", required=True)
    args = ap.parse_args()
    handler = functools.partial(NoCacheHandler, directory=args.dir)
    srv = ThreadingHTTPServer((args.bind, args.port), handler)
    print(f"Serving {args.dir} on http://{args.bind}:{args.port}/ (no-cache)", flush=True)
    srv.serve_forever()


if __name__ == "__main__":
    main()
