# Muhammad Sheikh Rukon, portfolio

One-page portfolio built with Next.js 15 and Payload CMS 3. The sections are hero, impact,
work, experience, off work and contact. Content (figures, bullets, cards, pictures, videos)
is edited in the Payload admin at `/admin`. The site is always dark.

Old routes redirect to the page sections (see `next.config.ts`). The blog is hidden for now,
and its posts stay in Payload.

## Off work videos

Upload in the admin under Videos (MP4 or WebM, 50 MB at most, a new file name each time),
then choose the video on Home: `videoPhotos`, `videoFootball`, `videoGames`. A card without a
video is hidden, and with none the section is gone. H.264 MP4 plays in the most browsers.

## Setup

1. Install dependencies: `npm ci`
2. Create `.env` with these names (values stay private):
   - `DATABASE_URI`: MongoDB connection string
   - `PAYLOAD_SECRET`: Payload secret
   - `BLOB_READ_WRITE_TOKEN`: Vercel Blob token (uploads go to local disk without it)
   - `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`:
     used by the contact form on the server. Messages are saved in Payload first.
3. Run `npm run dev`, or `npm run build && npm start` for production.

On Vercel, keep "Automatically expose System Environment Variables" turned on. The contact
form limit needs it to count each visitor separately.

## Scripts

- `npm run dev`: development server
- `npm run build`: production build
- `npm start`: serve the production build
