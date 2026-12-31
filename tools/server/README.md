# CARPG Server

One program for the computer that hosts the game for you and your friends: a window with an ON/OFF switch, cloud saves, and the players you see on the road.

## Use it

1. Start `CARPG-Server.exe`. A window opens.
2. Press the big button. The first time it downloads `cloudflared`, a free program from Cloudflare (40 to 60 MB). It is checked against the SHA-256 fingerprint GitHub has for that file.
3. When the light is green, scan the QR code or send the invite link.
4. Press the button again to switch it off.

The invite link is new each time the server is switched on. Players keep their player code and their saves: they open the new link and are back in.

## How it works

- A web page on https may only talk to an https address. Cloudflare's free "quick tunnel" gives this computer one. No port on the router is opened, and players do not see the address of the house. Quick tunnels are meant for testing, without any promise that they stay up. A server that runs all the time should get a fixed address.
- The game server listens on `127.0.0.1:8771`, the window on `127.0.0.1:8770`. Neither can be reached from the network directly.
- Everything is kept in `%AppData%\CARPG Server` (Linux: `~/.config/CARPG Server`). Copy that folder to back it up or to move to another computer.
- Saves: every version is a file of its own. The last 5 are kept, then one a day for two weeks. A device that has an older version than the server cannot write over it, the player is asked.
- Player codes are only stored as a hash. "New code" in the window makes a new one for somebody who lost theirs.
- The host can open the saves that players keep here.

## Build

```bash
go test ./...
GOOS=windows GOARCH=amd64 go build -trimpath -ldflags "-s -w -H windowsgui" -o CARPG-Server.exe .
```

For tests: `CARPG_DATA` (folder), `CARPG_PORT`, `CARPG_UI_PORT`, `CARPG_TUNNEL` (a program to use in place of cloudflared), `CARPG_CHECK`, `CARPG_GAME` (address of the game), `CARPG_NOBROWSER=1`.
