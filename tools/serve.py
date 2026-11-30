"""Servidor local con URLs limpias (igual que producción): /inicio, /nosotros, /seguro-auto...
Uso: python3 tools/serve.py [puerto]   (por defecto 5173)"""
import http.server, os, sys, urllib.parse

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *a, **k):
        super().__init__(*a, directory=ROOT, **k)

    def _redirect(self, to, code):
        self.send_response(code)
        self.send_header("Location", to)
        self.end_headers()

    def do_GET(self):
        u = urllib.parse.urlsplit(self.path)
        path, qs = u.path, ("?" + u.query if u.query else "")
        if path in ("/", "/index", "/index.html", "/inicio.html"):
            return self._redirect("/inicio" + qs, 302 if path == "/" else 301)
        if path.endswith(".html"):
            return self._redirect(path[:-5] + qs, 301)
        if "." not in os.path.basename(path) and os.path.isfile(os.path.join(ROOT, path.lstrip("/") + ".html")):
            self.path = path + ".html" + qs
        rng = self.headers.get("Range", "")
        file = os.path.join(ROOT, urllib.parse.unquote(path).lstrip("/"))
        if rng.startswith("bytes=") and os.path.isfile(file):
            return self._send_range(file, rng)
        return super().do_GET()

    # Peticiones por rango (206): Safari las necesita para reproducir video.
    def _send_range(self, file, rng):
        size = os.path.getsize(file)
        start_s, _, end_s = rng[6:].split(",")[0].partition("-")
        if start_s:
            start, end = int(start_s), min(int(end_s) if end_s else size - 1, size - 1)
        else:
            start, end = max(size - int(end_s), 0), size - 1
        if start >= size or start > end:
            self.send_response(416)
            self.send_header("Content-Range", f"bytes */{size}")
            return self.end_headers()
        self.send_response(206)
        self.send_header("Content-Type", self.guess_type(file))
        self.send_header("Accept-Ranges", "bytes")
        self.send_header("Content-Range", f"bytes {start}-{end}/{size}")
        self.send_header("Content-Length", str(end - start + 1))
        self.end_headers()
        with open(file, "rb") as f:
            f.seek(start)
            left = end - start + 1
            while left > 0:
                chunk = f.read(min(65536, left))
                if not chunk:
                    break
                try:
                    self.wfile.write(chunk)
                except (BrokenPipeError, ConnectionResetError):
                    break
                left -= len(chunk)

    def end_headers(self):
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 5173
    http.server.ThreadingHTTPServer(("", port), Handler).serve_forever()
