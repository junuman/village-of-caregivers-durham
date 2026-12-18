# Village of Caregivers Durham – website

A fast, accessible static website. It needs no database and runs on any web host
(Netlify, GitHub Pages, Cloudflare Pages, or regular shared hosting).
Built from the content document dated December 2026.

## Folders

| Folder / file        | What it is                                                                     |
| -------------------- | ------------------------------------------------------------------------------ |
| `src/pages/`         | The content of each page                                                       |
| `src/data/`          | **Events, resources and Our Impact content, which staff can edit** (see below) |
| `src/assets/`        | Styles, scripts, logo and photos                                               |
| `build.js`           | Adds the shared header and footer to every page and writes the site to `site/` |
| `site/`              | The finished website. Upload this folder to your host. Don't edit it directly. |

Site-wide settings (intake form link, Instagram, logo file, land acknowledgement
source link, domain) are at the top of `build.js`.

## Build and preview

You need [Node.js](https://nodejs.org) 16 or newer.

```
node build.js
npx serve site
```

Then open http://localhost:3000. To put the site on Netlify or Cloudflare Pages, set the
build command to `node build.js` and the publish directory to `site`.

## For Village staff: updating content

You can edit these files without a developer. Instructions are at the top of each file.

- **Events:** `src/data/events.js`. The next event is highlighted automatically, and
  past events are hidden automatically. Fill in each date, place and sign-up link as
  it is confirmed.
- **Resources:** `src/data/resources.js`. Phone numbers and emails become tap-to-call
  and tap-to-email links automatically. Check every number and link every six months.
- **Our Impact:** `src/data/impact.js` for member stories (with written permission only)
  and annual reports (accessible PDFs).

If a page goes blank after an edit, check for a missing comma or quotation mark.

## Before launch: checklist

Files to get from Arshia:

- [x] Logo files are in `src/assets/brand/`, made from the supplied logo PDF and icon webp
      (December 2026): header logo, large hero logo, favicon / phone icon, social share
      image. To swap in new versions, replace those files and keep the same names (or
      update the paths and sizes in `build.js`).
- [ ] Headshots: Arshia, Farzana, Nidhi (`Nidhi_Gupta_headshot.jpg`), Junaid and the Board.
      Save as compressed WebP in `src/assets/photos/`; each spot in `src/pages/about.html`
      has a comment showing the tag to swap in. Until then, initials circles show.

Content still to come (shown in square brackets on the site):

- [x] Reply time: 3-5 business days (Contact)
- [x] Phone number (Contact)
- [ ] Board bios, and confirmation that each director agrees to appear (About, `#board`)
- [ ] Two potential directors (hidden until confirmed)
- [ ] Conference details: online access, ticketed evening event (Events)
- [ ] Durham settlement agency names and links (Resources)
- [ ] Village Circle dates and places after January (`src/data/events.js`)
- [ ] Partner sign-up form link (Get Involved → Become a partner)

Links to add or confirm:

- [ ] Arshia's publication and Health Technology Assessment report links (About, selected work)
- [ ] Volunteer Toronto page with the volunteer definition (Get Involved)
- [ ] Region of Durham Land Acknowledgement page (`landAckSource` in `build.js`)
- [ ] Every resource link and phone number (Resources)

Setup:

- [x] **Contact form:** connected to Formspree (https://formspree.io/f/xvkrbapn), using the Village's
      Gmail account, so every message is emailed there and only Village staff can see
      submissions. Paste its address into `data-endpoint=""` in `src/pages/contact.html`.
      Each message includes `consent_given` and `consent_time` as the record of consent.
- [x] Domain set to villageofcaregiversdurham.com (`baseUrl` in `build.js`).
- [ ] **Chat assistant:** set up and deploy the Worker in `chat-worker/` (see `chat-worker/README.md`),
      then set `chatEndpoint` in `build.js`. After content changes, redeploy it so it stays current.
- [ ] Privacy wording reviewed by someone familiar with Ontario privacy requirements.
- [ ] Add a cookie notice if analytics or tracking are added.

Hidden for now (content kept as comments in `src/pages/programs.html`):
Care Organization (review March 2027) and Generations together (review June 2027).

## Accessibility (WCAG 2.2 AA) and phones

- Only the approved colour pairs are used (listed at the top of `styles.css`).
- Body text 18 px, one H1 per page, headings in order, no text in images except the logo.
- Skip link, landmarks, 3 px focus outlines, 44 px+ touch targets.
- Compact sticky header with a labelled **Menu** button and a small **Join** button; the
  menu opens full screen with a Close button and keeps keyboard focus inside it.
- Section links land below the sticky header; every page has "Back to top".
- Form fields have visible labels marked "(required)", errors in words next to each
  field plus a summary, a honeypot instead of a CAPTCHA, and a Send button that stays
  disabled until the consent box is checked.
- The email address is masked with a keyboard-accessible "Reveal email address" button and
  never appears in the HTML.
- The welcome line sets each language's code, and the Urdu runs right to left.

Before launch, test with WAVE or axe, keyboard only, NVDA or VoiceOver, 200% zoom, and real
phones (an iPhone, an older Android phone and a tablet).

## Publishing

The site is hosted on GitHub Pages at https://villageofcaregiversdurham.com,
served from the `gh-pages` branch.

To publish changes:

1. Edit files in `src/`.
2. Run `node publish.js`. It builds the site and pushes it to `gh-pages`;
   the live site updates in about a minute.
3. Commit and push your source changes to `main` as usual, so they are backed up.

(An automatic GitHub Actions deploy is in `.github/workflows/deploy.yml` but switched
off while Actions is unavailable on the account; instructions to switch it on are in
that file.)

DNS is managed at GoDaddy: four `A` records for `@` pointing to GitHub Pages, and a
`CNAME` for `www` pointing to `junuman.github.io`.
