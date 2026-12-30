# Entwicklung

Node.js ab Version 26, keine Pakete, kein Build-Schritt. Die Datenbank ist SQLite über das eingebaute Modul [`node:sqlite`](https://nodejs.org/docs/latest-v26.x/api/sqlite.html). Node führt es noch als „Release candidate“, daher vor einem Wechsel der Node-Hauptversion die Tests laufen lassen.

| Pfad | Inhalt |
| --- | --- |
| `src/main.js` | Start, Einstellungen, Beenden |
| `src/server.js` | HTTP-Server und Liste der API-Pfade |
| `src/database.js` | öffnet die Datenbank und spielt Migrationen ein |
| `src/migrations/` | Datenbankschema, eine Datei pro Schritt |
| `docs/API.md` | Beschreibung der Schnittstelle und ihre Regeln |
| `deploy/` | Container, Updates und Reverse-Proxy am Server |

## Einstellungen

| Variable | Standard | Bedeutung |
| --- | --- | --- |
| `PORT` | `8080` | Port |
| `HOST` | `127.0.0.1` | Adresse, im Container `0.0.0.0` |
| `GAME_CORE_DATA` | `data/` | Ordner der Datenbank |
| `GAME_CORE_VERSION` | `dev` | Version in `/healthz`, setzt das Image selbst |

## API erweitern

Pfad in `src/server.js` eintragen, in `docs/API.md` beschreiben und testen. Ein Test prüft, dass jeder Pfad dort beschrieben ist. Bestehende Pfade und Felder nicht umbenennen oder entfernen.

## Datenbank ändern

Neue Datei `src/migrations/NNNN_name.sql` mit der nächsten Nummer anlegen. Bereits veröffentlichte Dateien nicht mehr ändern. Jede Datei läuft in einer Transaktion.

Eine ältere Version startet nicht mit einer neueren Datenbank. Nach einem Release mit Migration ist ein Rollback daher nur mit einer Sicherung von davor möglich.

## Container testen

```sh
docker build -t game-core:test .
docker run --rm -p 127.0.0.1:8092:8080 game-core:test
```
