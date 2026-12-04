# Google Maps (student website)

## Environment (required in production)

Set these on the **production server** (`/opt/ciaonest/student/.env.local`) before `npm run build` — they are baked in at **build** time:

```bash
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_browser_key
# Optional — omit to use DEMO_MAP_ID for Advanced Markers
NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID=your_js_map_id
```

## Google Cloud Console

1. Enable **Maps JavaScript API** on the project.
2. Create an **API key** restricted to:
   - **HTTP referrers**
   - `https://ciaonest.com/*`
   - `https://www.ciaonest.com/*`
   - `http://localhost:3000/*` (development)
3. Ensure **billing** is enabled on the project (required — without it maps show *“For development purposes only”* and the *“This page can't load Google Maps correctly”* dialog).

## If you see “For development purposes only”

That is a **Google Cloud account** issue, not a CiaoNest code bug:

1. Open [Google Cloud Console](https://console.cloud.google.com/) → select the project that owns the API key.
2. **Billing** → link a billing account (Maps has a monthly free credit).
3. **APIs & Services** → **Library** → enable **Maps JavaScript API** (and **Places API** if using autocomplete).
4. **Credentials** → your browser key → **Application restrictions**: HTTP referrers → add:
   - `https://ciaonest.com/*`
   - `https://www.ciaonest.com/*`
   - `https://landlord.ciaonest.com/*`
5. On the VPS: confirm `/opt/ciaonest/student/.env.local` has `NEXT_PUBLIC_GOOGLE_MAPS_*`, then rebuild: `cd /opt/ciaonest/student && npm run build && pm2 restart ciaonest-student`
6. In Google Cloud **Maps JavaScript API** settings, turn off any **“restrict to localhost for development”** if enabled.

## Map ID

If Advanced Markers fail, remove `NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID` so the app uses `DEMO_MAP_ID`, or create a **JavaScript** map ID in Google Cloud Console.

## Landlord app

Use the same key with referrer `https://landlord.ciaonest.com/*` or a separate key — set `VITE_GOOGLE_MAPS_API_KEY` in `/opt/ciaonest/landlord/.env` and rebuild landlord.