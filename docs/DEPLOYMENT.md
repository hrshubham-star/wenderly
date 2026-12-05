# Deployment guide (≈ 20 minutes)

## 1. Database – MongoDB Atlas (free)
1. Go to https://www.mongodb.com/cloud/atlas → sign up → **Create** a free **M0** cluster.
2. **Database Access** → Add a database user (username + password).
3. **Network Access** → Add IP address → **Allow access from anywhere** (`0.0.0.0/0`) – needed for Render.
4. **Connect → Drivers** → copy the connection string, e.g.
   `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/wanderly?retryWrites=true&w=majority`
   (add `/wanderly` before the `?` so the database is named wanderly).

## 2. Push the code to GitHub
```bash
cd wanderly
git remote add origin https://github.com/<your-username>/wanderly.git
git push -u origin main
```

## 3. Backend – Render
1. https://render.com → **New → Web Service** → connect your GitHub repo.
2. Settings:
   - Root directory: `server`
   - Build command: `npm install`
   - Start command: `npm start`
3. Environment variables:
   - `MONGO_URI` = your Atlas string
   - `JWT_SECRET` = any long random string
   - `JWT_EXPIRES_IN` = `7d`
   - `CLIENT_URL` = your Vercel URL (add it after step 4, e.g. `https://wanderly.vercel.app`)
4. Deploy. Check `https://<your-api>.onrender.com/api/health` returns `{"success":true}`.
5. Load demo data once: Render → your service → **Shell** → `npm run seed`
   (or run `npm run seed` locally with `MONGO_URI` set to the Atlas string).

> Render's free tier sleeps after 15 minutes of inactivity; the first request can take ~50 seconds. Open the API URL a minute before your demo.

## 4. Frontend – Vercel
1. https://vercel.com → **Add New → Project** → import the same repo.
2. Root directory: `client` · Framework preset: **Vite**.
3. Environment variable: `VITE_API_URL` = `https://<your-api>.onrender.com/api`
4. Deploy. `client/vercel.json` already handles page refreshes on routes like `/packages/123`.
5. Copy the Vercel URL into Render's `CLIENT_URL` and redeploy the backend (fixes CORS).

(Netlify also works: base directory `client`, build `npm run build`, publish `client/dist`; `public/_redirects` is included.)

## 5. Final check
- Open the Vercel URL → log in with each demo account → complete the booking flow once.
- Put both links in the README.
