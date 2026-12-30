# Repository guidance

Rules for AI tools and contributors. Add project-specific rules below the general ones.

## Git

- Work on a branch and open a pull request. Never push directly to `main`.
- Write commit messages and pull request titles in English.
- Sign every commit with the configured key. Never bypass signing. If signing fails, leave the changes uncommitted and say so.
- Never force-push and never rewrite pushed history.

## Content

- Never commit secrets, credentials or personal data.

## game-core

Overview: [README.md](README.md). Structure, settings, database: [DEVELOPMENT.md](DEVELOPMENT.md) (German). API and its rules: [docs/API.md](docs/API.md).

- Talk to the maintainers in German (informal "du"). Code and comments are English.
- Plain ES modules on Node.js, no build step, no dependencies.
- Only what both games need belongs here. No game rules, no graphics, no running multiplayer sessions.
- The API only grows. Never rename or remove a path or field of an existing version.
- Never change a migration that was released; add a new one.
- Store as little personal data as possible. Never log e-mail addresses, names, tokens or IP addresses.
- This repository uses SHA-256 object names (64 characters). `actions/checkout` needs v6.0.3 or newer.
- Run `npm test` after every change.
