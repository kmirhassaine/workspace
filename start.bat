@echo off
chcp 65001 >nul
title AI Code Generator - Démarrage

echo [INFO] Nettoyage des anciens processus...
taskkill /F /FI "WINDOWTITLE eq AI Proxy Server*" >nul 2>&1
timeout /t 2 /nobreak >nul

echo [INFO] Démarrage du serveur Proxy Python...
start "AI Proxy Server" python proxy_server.py

echo [INFO] Initialisation (attente 5 secondes garanties)...
timeout /t 5 /nobreak >nul

echo [INFO] Tentative d'ouverture du navigateur...
start http://localhost:8080/api/proxy/serve

echo.
echo [SUCCESS] Application lancée !
echo Si échec de connexion, vérifiez que la fenêtre noire "AI Proxy Server" est ouverte.
echo.
pause