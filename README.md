# Scribble Relay

A draw-and-guess telephone party game for you and your friends.

## Put it online for free (about 10 minutes)

You need a free **GitHub** account and a free **Render** account. Neither needs a credit card.

### 1. Put the files on GitHub
1. Go to github.com, sign in, and click **New** (new repository).
2. Name it `scribble-relay`, leave it **Public**, and click **Create repository**.
3. On the next page, click **uploading an existing file**.
4. Unzip `scribble-relay.zip` on your computer. Drag **everything inside** the folder (`server.js`, `package.json`, `README.md` and the `public` folder) into the upload box.
5. Click **Commit changes**.

### 2. Turn it into a website on Render
1. Go to render.com and sign up with your GitHub account.
2. Click **New +** → **Web Service**, then pick your `scribble-relay` repository.
3. Fill in:
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Instance Type:** Free
4. Click **Create Web Service** and wait a minute or two until it says **Live**.
5. Your link is at the top, something like `https://scribble-relay-xxxx.onrender.com`. Send it to your friends.

## Things to know
- **It naps.** The free plan puts the site to sleep after about 15 minutes with nobody on it. The first person to open it after that waits about 30–60 seconds, then it's fast again. Open the site a minute before you play.
- **Lobbies don't last forever.** Games live in the server's memory. When the site naps or restarts, old lobby codes stop working, so just make a new lobby.
- **School computers:** it runs in any normal browser, needs nothing installed, and uses ordinary web requests. If your school's filter blocks the site's address, it won't load there.
- **Changing it later:** edit a file on GitHub and Render updates the site automatically.

## How to play
- **Host a game:** type your name, click **Create lobby**, and share the 4-letter code.
- **Join a game:** type the code and your name.
- **Secret mode** (host): everyone shows as "Hidden" with the same avatar. At the end, the host can click **Show real names**.
- **Hide drawing:** while drawing, cover your canvas with a fake doodle in case someone's peeking.
- **One screen:** pass one computer around if you're all in the same room.
