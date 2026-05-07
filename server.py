#!/usr/bin/env python3
"""
Serveur web simple pour l'application de génération de vidéo WAN 2.2
"""

import http.server
import socketserver
import os
import webbrowser
import threading

PORT = 8080
DIRECTORY = os.path.dirname(os.path.abspath(__file__))

class CustomHandler(http.server.SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=DIRECTORY, **kwargs)
    
    def log_message(self, format, *args):
        print(f"[{self.log_date_time_string()}] {format % args}")

def start_server():
    with socketserver.TCPServer(("", PORT), CustomHandler) as httpd:
        print(f"🚀 Serveur démarré sur http://localhost:{PORT}")
        print(f"📁 Répertoire: {DIRECTORY}")
        print(f"🎬 Ouvrez http://localhost:{PORT}/video_generator.html dans votre navigateur")
        print(f"⏹️  Appuyez sur Ctrl+C pour arrêter le serveur")
        httpd.serve_forever()

def open_browser():
    import time
    time.sleep(1)  # Attendre que le serveur démarre
    webbrowser.open(f"http://localhost:{PORT}/video_generator.html")

if __name__ == "__main__":
    # Démarrer le navigateur dans un thread séparé
    browser_thread = threading.Thread(target=open_browser, daemon=True)
    browser_thread.start()
    
    # Démarrer le serveur
    try:
        start_server()
    except KeyboardInterrupt:
        print("\n✅ Serveur arrêté.")
