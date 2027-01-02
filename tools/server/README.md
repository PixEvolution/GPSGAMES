# CARPG Server

The program for the computer that hosts the online world of CARPG: one world for everybody. A window with an ON/OFF switch, everybody's life, the book of who owns which acre, and the players you see on the road.

## Use it

1. Start `CARPG-Server.exe`. A window opens.
2. Log in once with the Redline Studio account **V**.
3. Press the big button. The first time it downloads `cloudflared`, a free program from Cloudflare (40 to 60 MB). It is checked against the SHA-256 fingerprint GitHub has for that file.
4. When the light is green, players press "Online world" in the game and are in. There is no link and no code.
5. Press the button again to switch it off. The game then says that the server is off, and everybody plays on with the saves on their device.

## How it works

- **How the game finds the server.** The address is a new one each time. The server writes it into the public record of the account V at Redline Studio (`users/u_Vg`, field `carpg`). Everybody can read that, and only V can change it. The game looks nowhere else, so nobody can put up a false server. The password of V is used once and not stored. The pass that Google gives for it is kept in `config.json`: do not give that file to anybody. "Sign out" deletes it.
- **Players** sign in with their Redline Studio account. Name and password go from the game to Google. The server only gets a note signed by Google that says who it is, and checks the signature.
- **One life for each account**, always in real time. A save with a skipped or changed clock is refused. A player can start over three times a day at the most.
- **Cloud saves.** Each account has 3, next to its life in the online world. They are only there while the server is on. A game that was played while it was off comes up when it is back. The save that was played last is the newest one, all other devices get it, and what it replaced becomes a backup.
- **Five backups** of each save: the newest, up to two that were replaced or deleted in the last two weeks, and the last ones from before today, this week, last week and this hour.
- **Property.** Each acre has one owner. Sales, rent and moving out between players are done here, also while they are away, and written as numbered lines. The game reads the lines when the player is back.
- **Freeroam servers.** Any player can start one from the game (Freeroam, Servers), public or with a password, for up to 24 players. They run inside this program (`room.go`), store nothing, and close when nobody is left. The host sets damage, date, time and weather, and can take players off.
- **One marketplace.** All ads are kept here (`market.json`), so everybody in the same area sees the same cars, and each car is sold once. The server knows nothing about cars: where there are too few ads it asks one of the games there to think up more. A car that a player sells can be bought while they are away, and the money goes through the same numbered lines.
- **People who are away go on living.** Each game leaves a plan of the next two weeks (`plans/`): when the character sleeps, works, drives and walks. The server follows it and shows the character to the others. When it is at home, only that is said, not where. After two weeks the last week goes around again, and after two months they are gone.
- **Money is still counted on the player's device.** The server checks trades between players and writes big jumps into the log, but it does not check every dollar.
- A web page on https may only talk to an https address. Cloudflare's free "quick tunnel" gives this computer one. No port on the router is opened, and players do not see the address of the house. Quick tunnels are meant for testing, without any promise that they stay up.
- The game server listens on `127.0.0.1:8771`, the window on `127.0.0.1:8770`. Neither can be reached from the network directly.
- Everything is kept in `%AppData%\CARPG Server` (Linux: `~/.config/CARPG Server`). Copy that folder to back it up or to move to another computer.
- Every version of a save is a file of its own. The host can open them.

## An address that stays

For a server that runs all day. It needs a free Cloudflare account that looks after the DNS of redlinestudio.dev.

1. In Cloudflare, make a tunnel with the public address `world.redlinestudio.dev` and the service `http://localhost:8771`.
2. In the window, open "Advanced: an address that stays", type the address, paste the key of the tunnel, and save.

## Since 1.8.0

- **Map services**: the game asks this server for directions, addresses, road data and weather. It asks the public service once, keeps the answer on disk (up to 4 GB in `maps`) and gives it to everybody. When the server is off, the game asks the public services itself. When a public service is out, this server (1.8.1) and the game each ask a second one, and for trips of up to about 25 miles the game can find the way by itself (`cf-way.js`). Map and hill pictures do not go through here. A directions server of your own goes in `config.json`: `"maps":{"route":"http://127.0.0.1:5000"}`.
- **Race lobbies**: a server of the kind "race" goes from race to race by itself.
- **Steering wheel**: force feedback for wheels the browser cannot drive.

## Build

```bash
go test ./...
GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -H windowsgui" -o CARPG-Server.exe .
```

For tests: `CARPG_DATA` (folder), `CARPG_PORT`, `CARPG_UI_PORT`, `CARPG_TUNNEL` (a program to use in place of cloudflared), `CARPG_CHECK`, `CARPG_GAME` (address of the game), `CARPG_NOBROWSER=1`, and stand-ins for Google: `CARPG_KEYS`, `CARPG_LOGIN`, `CARPG_TOKEN`, `CARPG_DOC`, `CARPG_OWNER`.
