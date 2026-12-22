"""Serve the packaged V13 preview locally. Rebuild only when explicitly requested."""
import functools
import http.server
import os
import subprocess
import sys
import webbrowser
from pathlib import Path

ROOT = Path(__file__).resolve().parent
PREVIEW = ROOT / "dist"
REQUIRED = ("index.html", "explore13.html", "library13.html", "ui13.css", "app13.js", "campus.jpg", "search-index.js", "resources13-data.js")

def main():
    if "--rebuild" in sys.argv:
        subprocess.run([sys.executable, "-X", "utf8", str(ROOT / "build.py")], cwd=ROOT, check=True)
    missing = [name for name in REQUIRED if not (PREVIEW / name).is_file()]
    if missing:
        raise SystemExit("Preview files are missing. Extract the ENTIRE ZIP first. Missing: " + ", ".join(missing))
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(PREVIEW))
    # If another local process owns the preferred port, use an OS-selected unused port.
    try:
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 8766), handler)
    except OSError as exc:
        print("Could not use port 8766 (" + str(exc) + "). Trying another local port.", flush=True)
        server = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    with server:
        url = "http://127.0.0.1:" + str(server.server_address[1]) + "/"
        print("\nPU Waly V13 preview is running.\nOpen this exact URL: " + url + "\nKeep this window open. Stop with Ctrl+C.\n", flush=True)
        if "--no-browser" not in sys.argv:
            try:
                if not webbrowser.open(url):
                    print("Browser did not open automatically. Copy the URL above into your browser.", flush=True)
            except Exception as exc:
                print("Open the URL manually. Browser launch message: " + str(exc), flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            print("\nPreview stopped.")

if __name__ == "__main__":
    main()
