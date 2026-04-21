import http.server
import socketserver
import json
import urllib.request
import urllib.error
import sys
import os

# Configuration
PORT = 8080
LM_STUDIO_URL = "http://localhost:1234"
OLLAMA_URL = "http://localhost:11434"

class ProxyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/proxy/serve':
            self.send_response(200)
            self.send_header('Content-type', 'text/html; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            try:
                # Cherche le fichier dans le dossier courant
                with open('ai_code_generator.html', 'r', encoding='utf-8') as f:
                    self.wfile.write(f.read().encode('utf-8'))
            except FileNotFoundError:
                self.wfile.write(b"<h1>Erreur: Fichier 'ai_code_generator.html' introuvable.</h1><p>Assurez-vous que le fichier HTML est dans le même dossier que ce script.</p>")
            return
        
        # Proxy pour la liste des modèles
        if self.path.startswith('/api/proxy/list_models?'):
            query = self.path.split('?')[1]
            params = dict(x.split('=') for x in query.split('&'))
            provider = params.get('provider', 'lmstudio')
            
            target_url = f"{LM_STUDIO_URL}/v1/models" if provider == 'lmstudio' else f"{OLLAMA_URL}/api/tags"
            
            try:
                req = urllib.request.Request(target_url)
                # Timeout plus court pour la détection
                with urllib.request.urlopen(req, timeout=5) as response:
                    data = response.read()
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(data)
            except Exception as e:
                print(f"[ERREUR] Échec liste modèles: {str(e)}")
                self.send_error(500, f"Erreur connexion: {str(e)}")
            return

        self.send_error(404, "Page non trouvee")

    def do_POST(self):
        if self.path.startswith('/api/proxy/generate'):
            content_length = int(self.headers['Content-Length'])
            post_data = self.rfile.read(content_length)
            data = json.loads(post_data.decode('utf-8'))
            
            provider = data.get('provider', 'lmstudio')
            prompt = data.get('prompt', '')
            model = data.get('model', '')
            system_prompt = data.get('system', 'Tu es un assistant code expert.')
            
            target_url = ""
            payload = {}
            
            # Timeout augmenté pour la génération (120s)
            timeout_val = 120 

            if provider == 'lmstudio':
                target_url = f"{LM_STUDIO_URL}/v1/chat/completions"
                payload = {
                    "model": model, 
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.7,
                    "max_tokens": 2048,
                    "stream": False
                }
            elif provider == 'ollama':
                target_url = f"{OLLAMA_URL}/api/generate"
                payload = {
                    "model": model,
                    "prompt": prompt,
                    "system": system_prompt,
                    "stream": False
                }
            else:
                self.send_error(400, "Provider inconnu")
                return

            try:
                req_data = json.dumps(payload).encode('utf-8')
                req = urllib.request.Request(target_url, data=req_data, method='POST')
                req.add_header('Content-Type', 'application/json')
                
                print(f"[INFO] Envoi à {provider}... (Timeout: {timeout_val}s)")
                
                # Utilisation d'un timeout explicite plus long
                with urllib.request.urlopen(req, timeout=timeout_val) as response:
                    result = response.read()
                    
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(result)
                    print("[INFO] Réponse reçue.")
                    
            except urllib.error.HTTPError as e:
                error_body = e.read().decode('utf-8')
                print(f"[ERREUR] HTTP {e.code}: {error_body}")
                self.send_error(e.code, f"Erreur API: {error_body}")
            except urllib.error.URLError as e:
                print(f"[ERREUR] URL Error (Timeout ou Connexion): {str(e.reason)}")
                self.send_error(504, f"Timeout ou Indisponible: {str(e.reason)}")
            except Exception as e:
                print(f"[ERREUR] Exception interne: {str(e)}")
                self.send_error(500, f"Erreur interne: {str(e)}")
        else:
            self.send_error(404, "Endpoint non trouve")

    def do_OPTIONS(self):
        self.send_response(200)
        self.send_header('Access-Control-Allow-Origin', '*')
        self.send_header('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
        self.send_header('Access-Control-Allow-Headers', 'Content-Type')
        self.end_headers()

    def log_message(self, format, *args):
        # Silence les logs HTTP standards pour ne pas encombrer
        pass

def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = None
    port_to_use = PORT
    
    # Tentative de trouver un port libre
    while port_to_use < PORT + 10:
        try:
            httpd = socketserver.TCPServer(("", port_to_use), ProxyHandler)
            break
        except OSError:
            port_to_use += 1
    
    if not httpd:
        print("CRITIQUE: Impossible de trouver un port libre (8080-8089). Fermez les autres applications.")
        input("Appuyez sur Entrée pour quitter...")
        return

    print(f"========================================")
    print(f"  SERVEUR PROXY ACTIF (Port {port_to_use})")
    print(f"  URL: http://localhost:{port_to_use}/api/proxy/serve")
    print(f"  Cible LM Studio: {LM_STUDIO_URL}")
    print(f"========================================")
    print(f"  En attente de requêtes...")
    print(f"  (Ne fermez pas cette fenêtre)")
    print(f"========================================")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt du serveur demandé...")
        httpd.shutdown()

if __name__ == "__main__":
    run_server()
