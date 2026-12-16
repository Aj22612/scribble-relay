# Turning on accounts (Supabase + Google login)

The site works without this. Until you finish, Far Out saves scores only in each person's browser and the **Log in** button stays hidden. Do the steps in order. They take about 20 minutes total.

---

## Optional first: get a `squad-arcade` web address

Render can't rename an existing address. To get `squad-arcade.onrender.com`, make a second Render service from the same GitHub repo:

1. Render → **New +** → **Web Service** → pick your repository.
2. Name: `squad-arcade`. Build Command `npm install`, Start Command `npm start`, Instance Type **Free**.
3. Create it. Your new address appears at the top (if `squad-arcade` was taken, Render adds a few letters).
4. Once it works, you can delete the old `scribble-relay` service (Settings → bottom → Delete). Do the steps below on the **new** service.

Use whichever address you end up with wherever these steps say **YOUR-SITE**.

---

## Part 1: Supabase (accounts + saved scores)

1. Go to **supabase.com** → **Start your project** → sign in with GitHub.
2. **New project**: name it `squad-arcade`, make a database password (save it somewhere), pick the region closest to you (East US), Free plan. Wait a minute while it sets up.
3. Left sidebar → **SQL Editor** → **New query**. Open `supabase-setup.sql`, copy everything, paste it in, and click **Run**. It should say "Success".
4. Get two values:
   - **Project URL**: click **Connect** at the top (or Project Settings → Data API). It looks like `https://abcdxyz.supabase.co`.
   - **Secret key**: Project Settings → **API Keys** → the **Secret** key (starts with `sb_secret_`). If you only see legacy keys, use **service_role**. Keep this private. Never put it in a page or share it.
5. In **Render**, open your web service → **Environment** → **Add Environment Variable**, and add:
   - `SUPABASE_URL` = your Project URL
   - `SUPABASE_SERVICE_KEY` = your secret key
   - `SESSION_SECRET` = any long random text you make up (mash the keyboard, 30+ characters)
6. Click **Save, rebuild and deploy**. When it says **Live**, the site has a **Log in** button, and username/password accounts work.

---

## Part 2: Google sign-in

1. Go to **console.cloud.google.com** and sign in with a **personal** Google account.
2. Top bar → project picker → **New Project** → name it `Squad Arcade` → Create, and make sure it's selected.
3. Search for **Google Auth Platform** (or APIs & Services → OAuth consent screen) → **Get started**:
   - App name: `Squad Arcade`, support email: your email
   - Audience: **External**
   - Contact email: your email → agree → **Create**
4. **Clients** → **Create client** → Application type: **Web application** → Name: `Squad Arcade`.
   - Under **Authorized redirect URIs** → **Add URI** → `https://YOUR-SUPABASE-PROJECT.supabase.co/auth/v1/callback` (your Supabase Project URL + `/auth/v1/callback`).
   - **Create**. Copy the **Client ID** and **Client secret**.
5. **Audience** → **Publish app** → Confirm. (Otherwise only people you list as "test users" can sign in.)
6. Back in **Supabase** → **Authentication** → **Sign In / Providers** → **Google** → turn it on → paste the Client ID and Client secret → **Save**.
7. Supabase → **Authentication** → **URL Configuration**:
   - **Site URL**: `https://YOUR-SITE.onrender.com`
   - **Redirect URLs** → **Add URL** → `https://YOUR-SITE.onrender.com/auth/callback` → Save.
8. Open your site → **Log in** → **Continue with Google**. Done!

**Heads up:**
- School Google accounts are often blocked from signing into outside sites. Friends whose school account doesn't work can use a personal Google account or make a username.
- If you ever want to hide the Google button, add `GOOGLE_LOGIN` = `off` in Render's Environment.

---

## Handy stuff

- **Answers the game didn't recognize:** Supabase → **Table Editor** → `far_out_missed`. To add good ones, open `farout-extra.js`, find the prompt, add the answer to the right rarity list, and upload the file to GitHub.
- **Leaderboards/accounts:** Table Editor → `far_out_daily`, `far_out_best`, `profiles`.
- **Supabase pauses** free projects that nobody uses for about a week. If the site says it can't log in after a break, open Supabase and click **Restore project**. Your data stays.
