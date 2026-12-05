# Zentura Store

Next.js (App Router) clothing store with an admin dashboard. Orders are sent through WhatsApp.

## Run on your computer
1. Install Node.js 20.9 or newer.
2. `npm install`
3. Copy `.env.example` to `.env.local`. Fill in `ADMIN_PASSWORD` and `SESSION_SECRET` (32+ random characters).
4. `npm run dev`, then open http://localhost:3000 (admin: http://localhost:3000/admin)

Items and uploaded images are saved in the `data/` folder. Delete it to restore the sample items.

## Deploy to Vercel
Vercel's free Hobby plan is meant for non-commercial use; use Pro (or another host) for a real shop.

1. Push this folder to a GitHub repository and import it in Vercel.
2. Project > Storage: add **Upstash Redis** (database) and a **Blob** store with **Public** access (images). Connect both to the project.
3. Project > Settings > Environment Variables: add `ADMIN_PASSWORD` and `SESSION_SECRET`.
4. Redeploy.
5. Sign in at `/admin`, add a test item with a photo, check it in the shop, then delete it.

Items added on your computer are not copied to the live site.

## Where things are
| Path | Contents |
| --- | --- |
| `app/(store)/` | Home, shop and item pages |
| `app/admin/`, `components/admin/` | Dashboard |
| `app/api/` | API routes |
| `lib/store.js` | Database and image storage |
| `lib/seed.js` | Sample items and default settings |
| `app/globals.css` | Colours (top of file) and styles |
