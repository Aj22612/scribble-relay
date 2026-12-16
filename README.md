# Squad Arcade

Party games for you and your friends. Every game here is an original with its own name, art and content; the "Inspired by" labels just point to the games that gave us the idea.

## Games
- **Scribble Relay** (`/scribble-relay`): write, draw, guess telephone game with lobbies and invite links.
- **Far Out** (`/far-out`): name the rarest right answer. Daily + Unlimited.

## Files (all go in the main folder of the GitHub repo, no subfolders)
| File | What it is |
|---|---|
| `server.js` | The web server. Runs lobbies, games, accounts |
| `package.json` | Tells Render how to start it |
| `hub.html` | Home page |
| `scribble.html` | Scribble Relay |
| `farout.html` | Far Out page |
| `farout.js` | Far Out game logic (scoring, typo matching) |
| `farout-scene.js` | Connects the map to the game (camera follows your score) |
| `farout-sky.js`, `farout-actors.js`, `farout-atlas.png` | Ayden's living-sky map: the art and animated creatures |
| `farout-data.js`, `farout-extra.js`, `farout-more.js` | Far Out prompts and answers (edit these to add answers) |
| `accounts.js` | Login system (Google + username) |
| `account.js` | The Log in button every page shows |
| `favicon.svg` | Squad Arcade tab icon |
| `art-scribble.webp`, `art-farout.webp`, `art-fire.webp`, `art-oddone.webp`, `art-dash.webp` |
| `fo-*.webp` | Far Out menu banner and sprites (rocket, satellite, lander, rover, UFO, octopus, whale…) |
| `sr-mascot.webp` | Scribble Relay mascot (cat on a pencil) | Game card pictures on the home page |
| `supabase-setup.sql` | Paste into Supabase once (see SETUP-ACCOUNTS.md) |

## Updating the site
Upload changed files to GitHub → Add file → Upload files → Commit. Render rebuilds by itself.

## Accounts
Off until you add Supabase keys in Render. Follow **SETUP-ACCOUNTS.md**.

## Adding a Far Out answer
Open `farout-extra.js`, find the prompt, and add the answer to the list for its rarity (6 lists, common → rarest). Separate answers with commas; put other spellings after a `/`.
