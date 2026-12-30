# game-core

The shared online service of the HighGroup games: accounts, saves, readable profiles and player statistics. The website [highgroup.at](https://highgroup.at) and the games [Highground](https://github.com/highgroup-at/highground) and [CoreFactory](https://github.com/highgroup-at/corefactory) use it through one versioned API.

It is not a game engine. Graphics, sound, controls, rules and running multiplayer sessions stay in the repository of each game.

## Status

Only the foundation exists: server, database with migrations, health check and the list of games. Planned, in this order:

1. Player statistics: both games report how many players are online
2. Accounts with sign-in by e-mail, saves for Highground
3. Several worlds per account for CoreFactory, with invited friends
4. Profiles on the website

## Principles

- Both games keep running in the browser without an account.
- With an account the save lives on the server, without one in the browser.
- The API only grows, so an older game keeps working with a newer game-core.
- game-core stores saves without knowing the rules of a game. For the website each game also supplies a small profile of labels and values.

## Run

Needs Node.js 26 or newer, no installation of packages.

```sh
npm start     # http://localhost:8080/healthz
npm test
```

API: [docs/API.md](docs/API.md) · Development: [DEVELOPMENT.md](DEVELOPMENT.md) · Server: [deploy/README.md](deploy/README.md)

## License

The source code is available under the [PolyForm Noncommercial License 1.0.0](LICENSE): you may use, change and share it for noncommercial purposes, as long as you pass on the license and the copyright notice. Commercial use needs our permission.
