#!/usr/bin/env python3
"""
Servidor estático mínimo para DistroGuru.

Sirve index.html / styles.css / app.js en http://localhost:8080
Ollama acepta peticiones con Origin http://localhost:11434... no, con
Origin http://localhost:8080 (verificado), así que esta página puede
hablar con la API de Ollama sin problemas de CORS.

Uso:
    python3 serve.py            # http://localhost:8080
    python3 serve.py 9000       # otro puerto
"""

import http.server
import os
import socketserver
import sys

PORT = int(sys.argv[1]) if len(sys.argv) > 1 else 8080
DIR = os.path.dirname(os.path.abspath(__file__))


class Handler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIR, **kwargs)

    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def log_message(self, fmt, *args):
        sys.stdout.write("[distroguru] %s\n" % (fmt % args))


class Server(socketserver.TCPServer):
    allow_reuse_address = True


if __name__ == "__main__":
    with Server(("127.0.0.1", PORT), Handler) as httpd:
        print(f"✅ DistroGuru corriendo en  http://localhost:{PORT}")
        print("   Pulsa Ctrl+C para detener.")
        try:
            httpd.serve_forever()
        except KeyboardInterrupt:
            print("\n👋 Servidor detenido.")
