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

# Augmentation du timeout pour éviter les erreurs lors du changement de modèle ou gros contextes
REQUEST_TIMEOUT = 600  # 10 minutes

class ProxyHandler(http.server.SimpleHTTPRequestHandler):
    def do_GET(self):
        if self.path == '/api/proxy/serve':
            self.send_response(200)
            self.send_header('Content-type', 'text/html; charset=utf-8')
            self.send_header('Access-Control-Allow-Origin', '*')
            self.end_headers()
            try:
                with open('ai_code_generator.html', 'r', encoding='utf-8') as f:
                    self.wfile.write(f.read().encode('utf-8'))
            except FileNotFoundError:
                self.wfile.write(b"<h1>Erreur: Fichier ai_code_generator.html non trouve.</h1>")
            return
        
        # Proxy pour la liste des modèles
        if self.path.startswith('/api/proxy/list_models?'):
            query = self.path.split('?')[1]
            params = dict(x.split('=') for x in query.split('&'))
            provider = params.get('provider', 'lmstudio')
            
            target_url = f"{LM_STUDIO_URL}/v1/models" if provider == 'lmstudio' else f"{OLLAMA_URL}/api/tags"
            
            try:
                req = urllib.request.Request(target_url)
                with urllib.request.urlopen(req, timeout=10) as response:
                    data = response.read()
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(data)
            except Exception as e:
                self.send_error(500, f"Erreur connexion {provider}: {str(e)}")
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
            
            # Gestion spécifique pour éviter les erreurs 500 lors du changement de modèle
            if provider == 'lmstudio':
                target_url = f"{LM_STUDIO_URL}/v1/chat/completions"
                payload = {
                    "model": model, 
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": prompt}
                    ],
                    "temperature": 0.7,
                    "max_tokens": 4096,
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
                
                print(f"[INFO] Envoi à {provider}... (Timeout: {REQUEST_TIMEOUT}s)")
                
                # Utilisation du timeout étendu
                with urllib.request.urlopen(req, timeout=REQUEST_TIMEOUT) as response:
                    result = response.read()
                    
                    self.send_response(200)
                    self.send_header('Content-type', 'application/json')
                    self.send_header('Access-Control-Allow-Origin', '*')
                    self.end_headers()
                    self.wfile.write(result)
                    print("[INFO] Réponse reçue avec succès.")
                    
            except urllib.error.HTTPError as e:
                error_body = e.read().decode('utf-8')
                print(f"[ERREUR] HTTP {e.code}: {error_body}")
                self.send_error(e.code, f"Erreur API: {error_body}")
            except urllib.error.URLError as e:
                print(f"[ERREUR] Timeout ou URL Error: {str(e)}")
                self.send_error(504, f"Timeout: Le serveur IA met trop de temps à répondre. Essayez un modèle plus léger ou réduisez la longueur du code.")
            except Exception as e:
                print(f"[ERREUR] Exception: {str(e)}")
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
        print(f"[PROXY] {args[0]}")

def run_server():
    socketserver.TCPServer.allow_reuse_address = True
    httpd = None
    port_to_use = PORT
    
    while port_to_use < PORT + 10:
        try:
            httpd = socketserver.TCPServer(("", port_to_use), ProxyHandler)
            break
        except OSError:
            port_to_use += 1
    
    if not httpd:
        print("Erreur: Impossible de trouver un port libre.")
        return

    print(f"========================================")
    print(f"  SERVEUR PROXY DEMARRE (Port {port_to_use})")
    print(f"  URL: http://localhost:{port_to_use}/api/proxy/serve")
    print(f"  Timeout étendu à {REQUEST_TIMEOUT}s pour gros modèles")
    print(f"========================================")
    
    try:
        httpd.serve_forever()
    except KeyboardInterrupt:
        print("\nArrêt du serveur...")
        httpd.shutdown()

if __name__ == "__main__":
    run_server()