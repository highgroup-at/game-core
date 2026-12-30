# game-core auf dem Server betreiben

Noch nicht in Betrieb. Geplant ist `/opt/highgroup-at/game-core/` neben den Spielen, erreichbar unter `https://api.highgroup.at`. Spiele im selben Docker-Netz `highgroup` erreichen den Dienst direkt unter `http://game-core:8080`.

Die Dateien hier haben den Aufbau, den das Einrichtungsskript der Server-Infrastruktur erwartet: Compose-Datei, `update.sh`, systemd-Timer und Caddy-Site.

## Vor dem ersten Einsatz

- **Image:** Das Paket nach dem ersten Release einmal auf öffentlich stellen, damit der Server es ohne Anmeldung laden kann.
- **DNS:** `api.highgroup.at` muss auf den Server zeigen.
- **Sicherung:** Für die Datenbank gibt es noch keine automatische Sicherung. Sie muss stehen, bevor Konten oder Spielstände gespeichert werden.

## Release

Ein veröffentlichter GitHub-Release mit Tag `vX.Y.Z` baut `ghcr.io/highgroup-at/game-core:vX.Y.Z`, stabile Releases aktualisieren auch `:latest`. Der Timer am Server holt neue Versionen ungefähr alle zwei Minuten und stellt bei einem Fehler das vorige Image wieder her. Hat das neue Release die Datenbank schon umgestellt, startet das vorige Image nicht mehr, siehe [DEVELOPMENT.md](../DEVELOPMENT.md#datenbank-ändern).

## Daten

Die Datenbank liegt im Docker-Volume `game-core_data`. Das Volume nicht löschen. Von Hand sichern, auch im laufenden Betrieb:

```bash
docker exec game-core node -e "new (require('node:sqlite').DatabaseSync)('/data/game-core.db').exec(\"VACUUM INTO '/data/backup.db'\")"
docker cp game-core:/data/backup.db ./game-core-backup.db
docker exec game-core rm /data/backup.db
```
