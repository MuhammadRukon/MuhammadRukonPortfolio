# Portfolio redesign plan
Status: approved (2026-12-31) · Track: known · Roadmap: none
Execution: executor, sequential, 9 packages (2b, 2c, 2d parallel-safe, not worth the extra tokens). Models: sonnet, except 2b opus and 3b haiku. Targeted review: 1b and 3c (content writes), 3a (public write endpoint).

## Summary
Replace the current multi-page site with the approved one-page design: coffee brown and black, dark by default with a light switch, and a hero cartoon that melts into the real photo under the cursor. Payload stays and holds all changing content. Done means every section reads from Payload, a save in the admin shows on the site without a redeploy, contact messages are stored and emailed, and old links still land somewhere useful.

**Design source of truth:** https://claude.ai/artifact/3E7sYscG5mTD7LL8Qtk6Ww. A full copy, images included, is in `D:/personal work/portfolio-redesign-concept/`. Read it there; it is outside the repo so the photo and drafts stay out of git. "The concept" below means that page.

## Decisions and findings
**Decided**
- Core sections only: hero, impact, work, experience, off work, contact. No services section, separate skills section or company strip.
- The impact section has no pictures. A short skills list sits beside the figures.
- Each off-work card (pictures, football, video games) opens a video when clicked.
- One page. Old routes redirect to sections. Blog hidden, posts kept in Payload. Achievements removed.
- Contact messages are saved in Payload first, then emailed through EmailJS from the server.
- Cartoon and photo are both replaceable from Payload.
- Keep Payload and its Local API. The only custom API routes are the existing resume download and the new contact route.

**Decided in this plan, change if you disagree**
- Headings, section order, menu links and the name "Rukon" live in code, because they are part of the design. Figures, bullets, cards and pictures live in Payload.
- Education is one line under Experience, as in the concept. `/education` redirects there.
- Off-work titles, drawings and order stay in code; each video is uploaded in Payload. A card without a video is hidden.
- Videos open in a large player over the page, with sound and controls, and load only after the click.
- The live site's long bullets stay in Payload untouched. New short fields feed the new design.
- The WhatsApp button is dropped, because the concept keeps phone numbers off the page.
- The colour switch ignores the visitor's system setting: dark first, then whatever they last picked.

**Findings**
- Local `main` is one commit behind `origin/main` (`5c2683f`, which adds `src/app/api/resume/route.ts`). `node_modules` is not installed.
- `src/collections/Projects.ts` has no image, category or order. `src/globals/Home.ts` has no portraits, stats or videos.
- `src/components/form/form.tsx` sends email from the browser and keeps its limit in localStorage, so anyone can bypass it.
- `/blogs` is coded to print the author's login email, but the live list is empty, so nothing shows today. Fixed separately on `fix/blog-author-email`; this plan removes the page.
- `src/app/(main)/projects/page.tsx` uses the default limit of 10 documents. New queries must turn pagination off.
- Media files are served from `/api/media/file/...` on the same origin, so the WebGL portrait can read them without CORS setup.
- `src/collections/Media.ts` accepts only PDF and images. Uploads through the server are capped at about 4.5 MB on Vercel, so videos must upload straight from the browser to Blob.
- `Education.title` is localized. Removing `localization` from `payload.config.ts` would change how that field is read, so leave it.
- The same static-over-catch-all routing that serves `/api/resume` will serve `/api/contact`.

**Reuse:** `src/lib/payload.ts`, `/api/resume`, the concept's CSS and reveal shader. **New dependencies:** none. **Skills:** git-hygiene for branch and commits; frontend-design for 2a to 2d.

## Global constraints
- **Match the concept.** Port its CSS values, copy and shader; do not redesign. Font: Host Grotesk through `next/font/google`.
- **Colours:** light coffee accent `#c4956a`; coffee text and links `#87522f` on light, `#d3a57b` on dark; hero browns from `#5e3a22` to `#a5714a`; pale tile `#e3c7a6`; dark page `#0c0c0c`, dark card `#191919`; light page `#f5f5f5`, light card `#ffffff`. No orange anywhere in the interface. Text on the light coffee accent is black. All colours are CSS variables on `[data-theme]`.
- **Styling:** tokens and shared pieces in `globals.css`; each section has its own CSS module beside it.
- **Server first.** Sections are server components. Client code only for: colour switch, menu, heading and counter reveal, portrait, video player, contact form.
- **Never test against live content.** Everything before 3c, including the Vercel preview, uses the copy described in Workspace.
- **Schema changes are additive.** Do not rename, remove or make required any existing field.
- **Empty fields never break the page.** A missing image, stat or list hides that piece.
- **Reduced motion:** no automatic sweep, blur-in or counting.
- **Accessibility:** visible focus, labelled fields, menu and video player close with Escape and return focus, body text contrast at least 4.5:1.
- **Privacy:** no email address, phone number or WhatsApp link on the page. Never print or commit `.env` values.
- **Content:** only facts already on the live site. No invented testimonials, prices or awards. The Tecnologia project is hidden, not deleted (its link returns 404).
- **Checks for every package:** `npx tsc --noEmit`, `npx eslint src`, `npm run build`. Build needs `DATABASE_URI`, `PAYLOAD_SECRET` and `BLOB_READ_WRITE_TOKEN` in `.env`. There is no test runner and this plan does not add one.

## Risks and open questions
| Risk | Handling |
|---|---|
| Local `.env` may point at the live database | Work on a copy; the content script prints its target and needs the owner's yes before the live run in 3c |
| Saving in the old live admin after the live fill could drop the new fields | Owner avoids editing content between the live fill and the merge, both in 3c |
| EmailJS refuses server calls by default | **Owner:** turn on API access for non-browser apps in EmailJS security settings, and add the four `EMAILJS_*` settings from 3a to `.env` and Vercel. Until then messages are still saved |
| "Thousands of brands" and "4M+ players" are strong claims | **Owner:** confirm both before launch |
| A replaced portrait may not line up with its pair | Admin rejects a pair whose width-to-height ratios differ by more than 1% |
| Edits made from a local admin do not refresh the live site | Weekly refresh stays as a backstop; edit content on the live admin |
| Large videos are slow or use up the Blob allowance | Limit each to 50 MB; advise 1080p MP4 (H.264) under 60 seconds. **Owner:** supply the three videos |
| WebGL unavailable or an image fails to load | Plain cartoon image stays visible |

## Workspace
Base: latest `main` after a pull. Branch: `feature/portfolio-redesign`, one pull request into `main`. Worktree or plain branch: decided at execution. Start with `npm ci`.

**Owner, before 1b:** create a second MongoDB database holding a copy of the live content, and a second Vercel Blob store. Point local `.env` and Vercel's Preview settings at them. Live settings stay on Production only.

## Phase 1: Content and refresh

### Phase 1a: Payload fields and refresh on save
- Owns: `src/collections/Projects.ts`, `src/collections/Experience.ts`, `src/globals/Home.ts`, `src/hooks/revalidate.ts` (new), `src/collections/{Education,Skills,Media}.ts`, `src/collections/Videos.ts` (new), `payload.config.ts`, `payload-types.ts`, `src/app/(payload)/admin/importMap.js`
- Depends on: — · Parallel-safe with: —
- Model: sonnet · Review: none
- Do:
  - Projects, all optional: `category`, `blurb`, `image` (media), `figure` and `figureLabel` (shown when there is no image), `tileColor`, `order` (number), `featured` (shows the card in the hero), `hidden` (checkbox, keeps it off the page).
  - Experience, all optional: `company`, `highlights[]` (short bullets), `order`.
  - Education, all optional: `school`, `years`, `order`. Records without `order` stay off the page.
  - Home, all optional: `intro`, `about`, `portraitCartoon`, `portraitPhoto`, `stats[]` (number, suffix, label, note), `videoPhotos`, `videoFootball`, `videoGames`.
  - Videos collection: MP4 or WebM, 50 MB at most, public read, optional caption. Upload straight from the browser to Blob, and serve from the Blob address so seeking works on iPhone. Images stay on the same-origin route, because the portrait needs that.
  - Portrait field help text: transparent background, same frame size, faces lined up.
  - Refresh `/` after a change to Home, or after a change or delete in Projects, Experience, Education, Skills, Media or Videos. The hook must do nothing when run outside Next, so scripts do not crash.
- Done when:
  - [ ] `npx payload generate:types` runs and `payload-types.ts` contains every field above.
  - [ ] The admin opens an existing project, saves it with all new fields empty, and shows no error.
  - [ ] Saving portraits of 1153×1300 and 1000×1000 is rejected with a message naming the mismatch.
  - [ ] A 20 MB MP4 uploads through the admin on a Vercel preview; a 60 MB file and a PDF are refused.
  - [ ] `git diff` shows no existing field removed, renamed or newly required.

### Phase 1b: Fill in the content
- Owns: `scripts/seed-redesign.ts` (new, deleted in 3c)
- Depends on: 1a · Parallel-safe with: —
- Model: sonnet · Review: targeted
- Do:
  - One script using the Local API. Default is a dry run that prints what it would write. `--write` applies it.
  - Source is the concept: seven projects, three jobs, the BSc line, three stats, both portraits and five project screenshots, all with alt text. The owner uploads the videos in the admin.
  - Match existing records by title. Never create a duplicate or overwrite a filled field.
  - Mark Tecnologia `hidden`. Report records it cannot match instead of guessing.
  - Print the database name and host, without credentials, before anything else. Stop if `BLOB_READ_WRITE_TOKEN` is missing, or uploads would land on the local disk.
  - Run `--write` on the copy only.
- Done when:
  - [ ] Dry run changes nothing: record counts and `updatedAt` values are the same before and after.
  - [ ] After `--write`, seven visible projects have a blurb, each has an image or a figure, and Tecnologia is hidden.
  - [ ] A second `--write` reports zero changes.
  - [ ] The existing long `description` and `responsibilities` text is unchanged.

## Phase 2: The page

### Phase 2a: Shell, theme, menu and footer
- Owns: `src/app/(main)/layout.tsx`, `src/app/(main)/globals.css`, `src/app/(main)/(home)/page.tsx`, `src/components/site/{nav,menu,theme-toggle,footer,section-heading}*`
- Depends on: 1a · Parallel-safe with: —
- Model: sonnet · Review: none
- Do:
  - Set the colour mode before first paint so the page never flashes the wrong theme.
  - The page fetches all content once, in parallel and without pagination, drops hidden projects, sorts by `order`, and passes data to sections. Keep the one-week `revalidate`.
  - The page imports each section from `src/components/sections/<name>/`. Create simple placeholders for hero, about, work, experience, off-work and contact, so later packages never edit `page.tsx`.
  - Section ids: `home`, `about`, `work`, `experience`, `contact`.
  - Section heading: two-tone text that sharpens word by word once when it enters view.
  - Menu uses a native `<dialog>`. Social links come from `Home.socials`.
  - Drop the `tw-animate-css` import from `globals.css`.
  - Page title, description and social preview image use the new design.
- Done when:
  - [ ] First visit is dark even when the system is set to light.
  - [ ] Switching to light and reloading stays light with no dark flash.
  - [ ] Escape closes the menu and focus returns to the menu button; choosing "Work" closes it and scrolls to `#work`.
  - [ ] With JavaScript off, every heading is readable.
  - [ ] No horizontal scroll at 390, 820 and 1440 px.

### Phase 2b: Hero and portrait reveal
- Owns: `src/components/sections/hero/*`, `public/portrait/*`
- Depends on: 2a · Parallel-safe with: 2c, 2d
- Model: opus · Review: none
- Do:
  - Port the concept's WebGL2 reveal: hard-edged blobs that follow the pointer, merge, and shrink over about 1.7 seconds. No animation or 3D library.
  - Portraits come from Home, falling back to the approved pair in `public/portrait/`.
  - One automatic sweep on load, then again after about 5.5 idle seconds. Touch works like the cursor, and vertical scrolling still works on top of the face.
  - Stop drawing when the hero is off screen or the tab is hidden, and release the WebGL context on unmount.
  - The cartoon is a normal prioritised image underneath, so it appears before the script loads.
- Done when:
  - [ ] Moving across the face shows the photo inside the blobs only, and the full cartoon returns within 3 seconds of leaving.
  - [ ] With WebGL disabled, the cartoon shows and the console has no error.
  - [ ] With reduced motion on, no sweep plays; hovering still reveals the photo.
  - [ ] Swapping either portrait in the admin changes the hero after a reload.
  - [ ] Scrolled to the footer, a performance trace shows no hero drawing.

### Phase 2c: Impact
- Owns: `src/components/sections/about/*`
- Depends on: 2a · Parallel-safe with: 2b, 2d
- Model: sonnet · Review: none
- Do:
  - Heading, about text, and stat rows that count up once. No pictures.
  - Skills list: one row per `SkillType` (Languages, Frontend, Backend, Testing and tools), names from Skills.
- Done when:
  - [ ] Changing a stat from 75 to 80 in the admin shows 80 after a reload.
  - [ ] The final figures are in the server HTML, so they read correctly without JavaScript.
  - [ ] Every skill in Payload appears exactly once; a type with no skills shows no row.
  - [ ] The section contains no images.

### Phase 2d: Work, experience and off work
- Owns: `src/components/sections/{work,experience,off-work}/*`
- Depends on: 2a · Parallel-safe with: 2b, 2c
- Model: sonnet · Review: none
- Do:
  - Work: tilted white-framed cards in the concept's staggered grid, straightening on hover. A card with no image shows its figure on `tileColor`.
  - Images go through `next/image` with correct sizes, and only those near the screen load.
  - Experience: black band with date, company, place and `highlights`. Without highlights, show the first three `responsibilities`.
  - Education: records with an `order`, one line each under the jobs: title, school, years. No CGPA.
  - Off work: three drawn cards, each a button with a play mark. Clicking opens a native `<dialog>` player and starts the video. Closing stops it.
- Done when:
  - [ ] Seven projects show in `order` and Tecnologia does not; adding an eighth keeps the grid intact.
  - [ ] Only the BSc shows under the jobs.
  - [ ] Each card opens its own project link.
  - [ ] A project with neither image nor figure shows its title on the tile, not a broken image.
  - [ ] Cards stack in one column at 390 px.
  - [ ] No video data is requested until a card is clicked; the right video then plays with controls.
  - [ ] Escape, the close button and a click outside each stop the sound and return focus to the card.
  - [ ] Clearing one video in the admin hides only that card; clearing all three hides the section.

## Phase 3: Contact and launch

### Phase 3a: Contact form and route
- Owns: `src/app/api/contact/route.ts` (new), `src/collections/Messages.ts` (new), `src/components/sections/contact/*`, `payload.config.ts`, `payload-types.ts`
- Depends on: 2a · Parallel-safe with: —
- Model: sonnet · Review: targeted
- Do:
  - Messages collection: `name`, `email`, `message`, `emailed`, `senderHash`. Only signed-in admins can read or delete. Public create through Payload's own API is refused; only the contact route writes.
  - Limits: name 100 characters, email 200, message 10 to 5000. JSON only. The server checks everything again.
  - Hidden trap field: when filled, answer 200 and store nothing.
  - At most 3 messages an hour per sender, counted from Messages. Store a keyed hash of the IP address, never the address itself. At most 6 emails a day in total, to stay within a free allowance of about 200 a month; check the current EmailJS quota and adjust. Later messages are saved without an email.
  - Save first, then email. If email fails, keep the message, set `emailed` to false, log the reason without the message text, and still tell the visitor it was sent.
  - Server settings: `EMAILJS_SERVICE_ID`, `EMAILJS_TEMPLATE_ID`, `EMAILJS_PUBLIC_KEY`, `EMAILJS_PRIVATE_KEY`. Send the names the current template uses: `name`, `email`, `title`, `time`, `message`.
  - Results show inside the form, not in `alert`. On failure keep what the visitor typed and point to LinkedIn.
  - Replace the old Netlify address in `cors` with `https://rukon-swe.vercel.app`.
- Done when:
  - [ ] A valid POST returns 200, creates one Message, and one email arrives.
  - [ ] An invalid email or a 9-character message returns 400 and stores nothing.
  - [ ] The fourth valid POST within an hour from one sender returns 429 and the form explains it.
  - [ ] With a wrong EmailJS key, the POST returns 200 and the Message has `emailed: false`.
  - [ ] Signed out, `GET /api/messages` and `POST /api/messages` both return 403.

### Phase 3b: Redirects and cleanup
- Owns: `next.config.ts`, `package.json`, `package-lock.json`, `README.md`, `payload.config.ts`, `payload-types.ts`, `src/globals/Navigation.ts`, all files deleted below
- Depends on: 1b, 2b, 2c, 2d, 3a · Parallel-safe with: —
- Model: haiku · Review: none
- Do:
  - Permanent redirects: `/projects` to `/#work`; `/experience` and `/education` to `/#experience`; `/skills` and `/achievements` to `/#about`.
  - Temporary redirects: `/blogs` and `/blogs/*` to `/`, so the blog can return.
  - Delete the old page folders, the old `src/components/*` folders except `logo` (used by the admin), `src/components/ui`, `src/app/config/email.ts`, `src/constant`, and unused hooks. Keep `src/hooks/revalidate.ts` and `src/enums`.
  - Remove the Navigation global from the config; its stored data stays in the database.
  - Uninstall what nothing imports after that: `@emailjs/browser`, `@payloadcms/richtext-slate`, both `@radix-ui` packages, `@react-three/fiber`, `three`, `@types/three`, `qss`, `motion`, `lucide-react`, `class-variance-authority`, `tw-animate-css`. Search before each removal.
  - Keep `graphql` (Payload needs it) and `@tabler/icons-react` (social icons).
- Done when:
  - [ ] Each of the five old pages returns 308 and `/blogs/anything` returns 307, with the targets above.
  - [ ] `/admin` loads with its logo, and Blogs still lists its posts.
  - [ ] `/api/resume` still downloads the PDF.
  - [ ] A clean `npm ci && npm run build` passes.

### Phase 3c: Live content and merge
Runs after Cross-Validation passes.
- Owns: live content, `scripts/seed-redesign.ts` (deleted here)
- Depends on: 3b · Parallel-safe with: —
- Model: sonnet · Review: targeted
- Do:
  - Take a backup of the live database first.
  - Dry run against live. Show the owner the output and the target, and **wait for a yes** before `--write`.
  - Delete the script, then ask the owner before merging the pull request.
- Done when:
  - [ ] The backup exists and its record counts match live.
  - [ ] Live has seven visible projects and both portraits, and the old long text is unchanged.
  - [ ] After the merge, https://rukon-swe.vercel.app/ shows the new page and `/projects` lands on `#work`.
  - [ ] One edit saved in the live admin shows after a reload.

## Cross-Validation
Uses the content copy, never live.
- [ ] Type check, lint and production build all pass.
- [ ] Side by side with the concept at 390, 820 and 1440 px, dark and light, each section matches in layout, colour and copy.
- [ ] On a Vercel preview: edit the intro in that preview's admin, save, reload, and the new text shows with no redeploy.
- [ ] Send one real contact message on the preview: it appears in Payload and arrives by email.
- [ ] Lighthouse on a mobile profile: Performance at least 85, Accessibility at least 95, layout shift under 0.1.
- [ ] Off-work videos play and can be skipped through on Chrome and on an iPhone.
- [ ] Whole page works by keyboard alone, and with reduced motion on.
- [ ] No email address, phone number or server key in the page HTML or JavaScript.
- [ ] Every "Done when" item above is ticked, then one quality review of the full branch diff.

## Out of scope
- Blog pages, project detail pages, Bangla version, testimonials, pricing, FAQ and awards.
- Payload live preview and drafts. Add when saving straight to the live page becomes uncomfortable.
- Captcha. The trap field and sender limit are enough for now; add one if spam still gets through.
- Removing localization or GraphQL from Payload.
- A test runner. Add one when there is more logic than the contact route.

## Rollback
- Before merge: delete the branch. The added Payload fields are optional and the current site ignores them.
- After merge: use Vercel's instant rollback to the previous deployment, then revert the merge commit.
- Keep the old `NEXT_PUBLIC_EMAIL_*` settings in Vercel for two weeks after launch, since a rolled-back site needs them.
- Permanent redirects are cached by browsers. If the old pages must return, change those redirects first.

## Execution Progress

**Status: in progress**
_Last updated: 2026-12-31 — Branch: feature/portfolio-redesign — Workspace: worktree at D:/personal work/MuhammadRukonPortfolio-redesign_
Strategy: executor; 1a, 1b, 2a in order, then 2b + 2c + 2d in parallel, then 3a, 3b, Cross-Validation, 3c. Owner reviews in the browser as pieces land.

Test data: local MongoDB `portfolio-redesign-test` (copy of live content, user accounts left out). No Blob token locally, because the only token available is the live store's; uploads go to local disk.

| Package | Status | Commit | Model | Notes |
| --- | --- | --- | --- | --- |
| 1a. Payload fields and refresh | done | `0927a3d`, `b6a042b` | sonnet | Not run: video upload on Vercel preview (moved to 4). Types need `npx tsx node_modules/payload/bin.js generate:types --disable-transpile` on Node 26 |
| 1b. Fill in the content | done | `0687ed7`, `5f5a93e`, `99a84ca` | sonnet | Reviewed; 5 findings fixed. Not run: real Blob uploads, remote write. Owner added Outlet Expense as 8th project (picture to come) |
| 2a. Shell, menu, footer, shared motion | done | `47bae9e`, `5cf6afb`, `524d1dc` | sonnet | Build passes. Open: social preview image is the raw portrait, not a designed card. Not run: non-Chrome browsers |
| 2b. Hero and portrait reveal | done, merged | `005ec4d`, `1c4771b`, `29b4486` | opus | Not run: Safari, Firefox, real phone, admin click-through |
| 2c. Impact | done, merged | `a39243d`, merge `1e6dbc0` | sonnet | Not run: stat edit through the admin on a production build (carry to Cross-Validation) |
| 2d. Work, experience | done; Work rebuilt as curved scroll | `763eccc`, `79cd08c` | opus | Not run: Safari, Firefox, real phone. Safari 3D is the first thing to check |
| 3a. Contact form and route | done; form now opens in a header panel | `8709fc0`, `d5a33ce`, `7090245`, `a2c9afd`, `43853df`, `4b05cf2` | sonnet, opus | Not run: real email (no EMAILJS_* yet), Vercel IP header, real phones with on-screen keyboard |
| 3b. Redirects and cleanup | done, merged | `74a222d`, `ba01297`, `19cd1be`, `fcd96d2` | haiku | `src/lib/utils.ts`, clsx, tailwind-merge now unused. Blog posts in admin not checked (none exist) |
| Cross-Validation | done | `b718c78`..`b5016cb` | opus | Lighthouse mobile 92/96/100/100 before fixes. Clean `npm ci` and build pass after fixes. Launch gates: EMAILJS settings; fill content BEFORE merge; Vercel system variables on |
| 4. Off-work cards, video upload and player | done | `6047b7e`..`514093f` | sonnet | Placeholder clips set in local test DB only. Not run: live Blob upload, Safari/iOS |
| 3c. Live content and merge | pending | — | sonnet | needs owner's yes |

### Owner changes during the build (2026-12-31)
- Video comes last. Off-work cards, video upload and the player leave 1a and 2d and become package 4. Sections the current site already has are finished first.
- The page must match the reference video's look and motion. Nothing may appear suddenly: every element animates in, and every state change (menu, theme, form result) is animated. This replaces the plan's lighter motion rules, except that reduced-motion visitors still get a calm version.
- Show each piece in the in-app browser for feedback as it lands.
- Always dark. The light theme and theme switch are removed; ignore every light-mode item in the plan, including in Cross-Validation.
- (2027-01-01) Selected Work is replaced: a horizontal curved scroll like https://konrad.design/, cards are plain links, no image-reveal hover over them.
- (2027-01-01) Header stays fixed on screen, like https://landonorris.com/: name, a contact button and the menu button. The contact section is removed; contact becomes an animated panel opened from the header, in the site's own style.
- (2027-01-01) Impact, Career journey and footer looked too plain. Make them visually richer within the current theme.
  - Done: `b4fdf28`, `7706a3d`, `7ba0197`, `cb34aab`, `1a11ec4`. Build passes. Not run: Safari, Firefox, real phone, screen reader, weak-GPU frame rate. Check the liquid blend effect in Safari.
- (2027-01-01) Branch pushed to origin. Owner: only `main` may deploy, so `vercel.json` turns every other branch off. KEEP this file when merging; branches cut before the merge do not have it.
- (2027-01-01) Add a loader: low-end devices stutter in the first 3 seconds (measured at 6x CPU slowdown: long tasks up to 423 ms, one of 248 ms at 3.0 s during the portrait entrance; 60fps afterwards).
- (2027-01-01) Hero: too many "Rukon". Bottom-left becomes the rotating titles from Payload `designations` with a scramble effect; ghost word no longer repeats the name. Starts after the loader lands (same files).
- (2027-01-01) Ghost RUKON stays. Talk card says "Got a technical problem? / Let's solve it". Loader becomes a funny cartoon: a cup spills coffee over the owner's head. Footer wordmark runs edge to edge with a smaller gap above the credit.
- (2027-01-01) Owner saw the edge-to-edge footer wordmark and rejected it: back inside the container. Smaller gap above the credit stays.
- (2027-01-01) Owner rejected the cartoon coffee loader and its flood ("stupid", "everything is so coffee ish"). New loader: black, white RUKON on the hero's own grid lines, opening as column panels; no brown, no liquid. Amount of brown in the rest of the site: owner to decide.
- (2027-01-01) Owner chose the darker site from side-by-side pictures, hero included: black base everywhere, coffee only as accent (buttons, arrows, numbers, one career card, small glow behind the portrait). Footer glow removed.
- (2027-01-01) Career cards judged boring. Owner picked mock-up A: sticky rolling year, coffee progress line, large company names lighting up, no cards. Key facts marked with **asterisks** in `highlights`, so the live fill (3c) must use the updated seed script.
