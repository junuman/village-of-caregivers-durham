#!/usr/bin/env node
/*
 * Village of Caregivers Durham – static site builder
 *
 * Reads each page in src/pages/, wraps it in the shared header and footer,
 * and writes the finished site to site/ using clean URLs
 * (for example src/pages/about.html -> site/about/index.html).
 *
 * Run:  node build.js
 */
const fs = require("fs");
const path = require("path");
const vm = require("vm");

const SRC = path.join(__dirname, "src");
const OUT = path.join(__dirname, "site");

const SITE = {
  name: "Village of Caregivers Durham",
  tagline: "Information. Resources. Connections.",
  intakeForm: "https://forms.gle/k9t1gzfeaX3Ve4ai7",
  circleSignup: "https://tinyurl.com/JoinVillageCircle",
  instagram: "https://www.instagram.com/villageofcaregivers.durham/",
  instagramHandle: "@villageofcaregivers.durham",
  // Region of Durham land acknowledgement page. Confirm before launch.
  landAckSource: "https://www.durham.ca/en/regional-government/land-acknowledgement.aspx",
  // The live domain (used for canonical and link-preview URLs).
  baseUrl: "https://villageofcaregiversdurham.com",
  // Logo files, made from the supplied logo (December 16, 2026). Use as supplied:
  // never crop, recolour, stretch or redraw, and only on a white background.
  logo: "assets/brand/VoCD_logo_header.png",      // header, 313 x 120
  logoWidth: 313,
  logoHeight: 120,
  logoLarge: "assets/brand/VoCD_logo_large.png",  // Home page hero, 887 x 340
  logoLargeWidth: 887,
  logoLargeHeight: 340,
  icon: "assets/brand/VoCD_icon.webp",            // the heart-and-home mark on its own
  favicon: "assets/brand/VoCD_favicon_512.png",   // browser tab and phone home screen
  shareImage: "assets/brand/VoCD_social_share_1200x630.png",
  // Chat assistant: the address of the deployed Cloudflare Worker (see
  // chat-worker/README.md), for example "https://voc-chat.example.workers.dev".
  // Leave "" to hide the chat button.
  chatEndpoint: process.env.VOC_CHAT_ENDPOINT || "",
};

const NAV = [
  { key: "home", label: "Home", href: "" },
  { key: "about", label: "About", href: "about/" },
  { key: "programs", label: "What We Offer", href: "programs/" },
  { key: "get-involved", label: "Get Involved", href: "get-involved/" },
  { key: "resources", label: "Resources", href: "resources/" },
  { key: "events", label: "Events", href: "events/" },
  { key: "contact", label: "Contact", href: "contact/" },
];

const NEW_TAB = '<span class="visually-hidden"> (opens in a new tab)</span>';

// Masked email. The real address is assembled in the browser by site.js,
// so it never appears in the page's HTML.
const EMAIL = `<span class="email-reveal">
            <span class="email-masked" aria-hidden="true">vil•••••@•••••.com</span>
            <button type="button" class="link-button email-reveal-btn">Reveal email<span class="visually-hidden"> address</span></button>
          </span>`;

const INSTAGRAM_ICON = `<svg class="ig-icon" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none"/></svg>`;

function announcement(root) {
  return `<div class="announce" id="announce">
    <div class="container announce-inner">
      <p>Coming soon: Caregiver Conference 2027. <a href="${root}events/#conference">Learn more<span class="visually-hidden"> about the Caregiver Conference</span></a></p>
      <button type="button" class="announce-close" aria-label="Close announcement">
        <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
      </button>
    </div>
  </div>`;
}

function header(page, root) {
  const links = NAV.map((item) => {
    const current = item.key === page.nav ? ' aria-current="page"' : "";
    return `<li><a href="${root}${item.href}"${current}>${item.label}</a></li>`;
  }).join("\n            ");

  return `<a class="skip-link" href="#main">Skip to main content</a>
  ${announcement(root)}
  <header class="site-header" id="top">
    <div class="container header-inner">
      <a class="brand" href="${root}">
        <img src="${root}${SITE.logo}" alt="Village of Caregivers Durham, home" width="${SITE.logoWidth}" height="${SITE.logoHeight}">
      </a>
      <a class="btn btn-primary btn-small header-join-mobile" href="${SITE.intakeForm}" target="_blank" rel="noopener">Join${NEW_TAB}</a>
      <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav">
        <span class="nav-toggle-bars" aria-hidden="true"></span>
        Menu
      </button>
      <nav id="site-nav" class="site-nav" aria-label="Main">
        <div class="nav-panel-top">
          <span class="nav-panel-title">Menu</span>
          <button class="nav-close" type="button">
            <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"><path d="M6 6l12 12M18 6 6 18"/></svg>
            Close<span class="visually-hidden"> menu</span>
          </button>
        </div>
        <ul>
            ${links}
        </ul>
        <a class="btn btn-primary header-cta" href="${SITE.intakeForm}" target="_blank" rel="noopener">Join the Village${NEW_TAB}</a>
      </nav>
    </div>
  </header>`;
}

function footer(root) {
  const year = new Date().getFullYear();
  return `<p class="container back-to-top"><a href="#top">Back to top</a></p>
  <footer class="site-footer">
    <div class="container footer-grid">
      <div>
        <p class="footer-name"><span class="footer-mark"><img src="${root}${SITE.favicon}" alt="" width="48" height="48" loading="lazy"></span>${SITE.name}</p>
        <p>${SITE.tagline}</p>
        <p>Village of Caregivers Durham, Durham Region, Ontario</p>
      </div>
      <div>
        <h2 class="footer-heading">Reach us</h2>
        <p>Email: ${EMAIL}</p>
        <p>Follow us on Instagram:<br>
          <a class="ig-link" href="${SITE.instagram}" target="_blank" rel="noopener">${INSTAGRAM_ICON}${SITE.instagramHandle}${NEW_TAB}</a></p>
      </div>
      <div>
        <h2 class="footer-heading">Links</h2>
        <ul class="footer-links">
          <li><a href="${root}impact/">Our Impact</a></li>
          <li><a href="${root}privacy/">Privacy and Accessibility</a></li>
          <li><a href="${root}contact/">Contact</a></li>
        </ul>
      </div>
    </div>
    <div class="container footer-note">
      <p>Village of Caregivers Durham is a not-for-profit corporation incorporated under Ontario's Not-for-Profit Corporations Act, 2010 serving all of Durham Region. We are not an emergency service. If you are in crisis, call <a href="tel:911">911</a> or <a href="tel:988">988</a>, the Suicide Crisis Helpline.</p>
    </div>
    <div class="container land-ack">
      <h2 class="footer-heading">Land acknowledgement</h2>
      <p>Village of Caregivers gathers on the lands of the Michi Saagiig Anishinaabeg, who have cared for these lands and waters for thousands of years, and on the treaty territories of the Williams Treaties First Nations: the Mississaugas of Scugog Island, Alderville, Hiawatha and Curve Lake First Nations, and the Chippewa Nations of Georgina Island, Beausoleil and Rama. Durham is also home to large Métis and growing Inuit communities. We honour Indigenous Peoples as rights holders, stewards of these lands, and keepers of knowledge about caring for one another across generations.</p>
      <p>We recognize that colonialism is not only history. It still shapes who can reach care, and many who have made their homes here, including newcomers, carry its legacies too: care that feels far away, offered in an unfamiliar language or culture, or held back by stigma. As a Village, we commit to learning from Indigenous knowledge and to bringing care closer, in people's own languages, cultures, faiths and genders, for everyone who calls this land home. We are all Treaty people.</p>
      <p class="land-ack-source">Adapted from the <a href="${SITE.landAckSource}" target="_blank" rel="noopener">Region of Durham Land Acknowledgement${NEW_TAB}</a>.</p>
      <p class="footer-copy">&copy; ${year} Village of Caregivers Durham</p>
    </div>
  </footer>`;
}

function layout(page, body, root) {
  const canonical = SITE.baseUrl + "/" + (page.path ? page.path + "/" : "");
  const scripts = (page.scripts || [])
    .map((s) => `<script src="${root}${s}" defer></script>`)
    .join("\n  ");
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title}</title>
  <meta name="description" content="${page.description}">
  <link rel="canonical" href="${canonical}">
  <meta property="og:title" content="${page.title}">
  <meta property="og:description" content="${page.description}">
  <meta property="og:type" content="website">
  <meta property="og:image" content="${SITE.baseUrl}/${SITE.shareImage}">
  <meta name="theme-color" content="#03345f">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" type="image/png" sizes="512x512" href="${root}${SITE.favicon}">
  <link rel="apple-touch-icon" href="${root}${SITE.favicon}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=DM+Serif+Display&family=Montserrat:wght@400;500;600;700&display=swap">
  <link rel="stylesheet" href="${root}assets/styles.css">
  <script>document.documentElement.className += " js";</script>
  <script src="${root}assets/site.js" defer></script>
  ${scripts}${SITE.chatEndpoint ? `
  <script src="${root}assets/chat.js" defer data-endpoint="${SITE.chatEndpoint}" data-privacy="${root}privacy/#chat"></script>` : ""}
</head>
<body>
  ${header(page, root)}
  <main id="main" tabindex="-1">
${body}
  </main>
  ${footer(root)}
</body>
</html>
`;
}

function copyDir(from, to) {
  if (!fs.existsSync(from)) return;
  fs.mkdirSync(to, { recursive: true });
  for (const entry of fs.readdirSync(from, { withFileTypes: true })) {
    const s = path.join(from, entry.name);
    const d = path.join(to, entry.name);
    if (entry.isDirectory()) copyDir(s, d);
    else fs.copyFileSync(s, d);
  }
}

// ---------- Chat assistant knowledge ----------
// Turns the website's pages and data files into plain text for the chat
// assistant (chat-worker/src/knowledge.js), so it only answers from what the
// website actually says. Rebuilt on every build; redeploy the Worker after
// content changes (see chat-worker/README.md).
function pageToText(html) {
  return html
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
    .replace(/<span class="visually-hidden">[\s\S]*?<\/span>/g, "")
    .replace(/<a [^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi, (m, href, text) => {
      const label = text.replace(/<[^>]+>/g, "").trim();
      if (href.startsWith("#") || href.startsWith("mailto:")) return label;
      const link = href.startsWith("tel:") ? href.slice(4) : href;
      return label && label !== link ? `${label} (${link})` : link;
    })
    .replace(/<\/(h[1-6]|p|li|tr|div|section|dt|dd)>/gi, "\n")
    .replace(/<(h[1-6])[^>]*>/gi, "\n## ")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&rsquo;/g, "'").replace(/&ndash;/g, "–")
    .replace(/&mdash;/g, "—").replace(/&copy;/g, "©").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"')
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function readData(file, names) {
  const sandbox = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(SRC, "data", file), "utf8"), sandbox);
  return names.map((n) => `${n}:\n${JSON.stringify(sandbox.window[n], null, 1)}`).join("\n\n");
}

function writeChatKnowledge(pages) {
  const base = SITE.baseUrl + "/";
  const parts = [
    `# About the organization
${SITE.name}. Tagline: "${SITE.tagline}" Motto: "Every caregiver needs a village."
Website: ${base}
Join the Village (intake form): ${SITE.intakeForm}
Village Circle sign-up: ${SITE.circleSignup}
Instagram: ${SITE.instagramHandle} (${SITE.instagram})
Email: shown on the website's Contact page. To reach the Village, use the Contact page form: ${base}contact/
Village of Caregivers Durham is a not-for-profit corporation incorporated under Ontario's Not-for-Profit Corporations Act, 2010, serving all of Durham Region. It is not an emergency service. In a crisis, call 911, or 988 (Suicide Crisis Helpline).`,
  ];
  for (const p of pages) {
    if (p.page.file) continue; // skip the 404 page
    const url = base + (p.page.path ? p.page.path + "/" : "");
    parts.push(`# Page: ${p.page.title}\nURL: ${url}\n\n${pageToText(p.body)}`);
  }
  parts.push(`# Events data (shown on ${base}events/)\n${readData("events.js", ["VOC_EVENTS"])}`);
  parts.push(`# Resources data (shown on ${base}resources/)\n${readData("resources.js", ["VOC_RESOURCES"])}`);
  parts.push(`# Impact data (shown on ${base}impact/)\n${readData("impact.js", ["VOC_TESTIMONIALS", "VOC_REPORTS"])}`);
  const text = parts.join("\n\n");
  const out = path.join(__dirname, "chat-worker", "src", "knowledge.js");
  fs.writeFileSync(out, `// Generated by build.js from the website content. Do not edit by hand.\nexport default ${JSON.stringify(text)};\n`);
  console.log(`chat knowledge: ${text.length} characters`);
}

function build() {
  // Clear the old build. OneDrive or an open editor can briefly lock files on
  // Windows, so retry, and if that still fails, just overwrite files in place.
  try {
    fs.rmSync(OUT, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  } catch (err) {
    console.warn("Could not clear site/ (a file may be open or syncing); overwriting in place.");
  }
  fs.mkdirSync(OUT, { recursive: true });

  const pagesDir = path.join(SRC, "pages");
  const knowledgePages = [];
  for (const file of fs.readdirSync(pagesDir).filter((f) => f.endsWith(".html"))) {
    const raw = fs.readFileSync(path.join(pagesDir, file), "utf8");
    const match = raw.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
    if (!match) throw new Error(`${file} is missing its page settings comment`);
    const page = JSON.parse(match[1]);
    // Pages served from any URL (like the 404 page) use root-relative links.
    const root = page.file ? "/" : page.path ? "../" : "./";
    const body = raw
      .slice(match[0].length)
      .replace(/<!--\s*HIDDEN[\s\S]*?END HIDDEN\s*-->/g, "")
      .replace(/\{\{root\}\}/g, root)
      .replace(/\{\{intakeForm\}\}/g, SITE.intakeForm)
      .replace(/\{\{circleSignup\}\}/g, SITE.circleSignup)
      .replace(/\{\{instagram\}\}/g, SITE.instagram)
      .replace(/\{\{instagramHandle\}\}/g, SITE.instagramHandle)
      .replace(/\{\{instagramIcon\}\}/g, INSTAGRAM_ICON)
      .replace(/\{\{logo\}\}/g, root + SITE.logo)
      .replace(/\{\{logoLarge\}\}/g, root + SITE.logoLarge)
      .replace(/\{\{icon\}\}/g, root + SITE.icon)
      .replace(/\{\{email\}\}/g, EMAIL)
      .replace(/\{\{newTab\}\}/g, NEW_TAB);

    knowledgePages.push({
      page,
      body: raw
        .slice(match[0].length)
        .replace(/<!--\s*HIDDEN[\s\S]*?END HIDDEN\s*-->/g, "")
        .replace(/\{\{root\}\}/g, SITE.baseUrl + "/")
        .replace(/\{\{intakeForm\}\}/g, SITE.intakeForm)
        .replace(/\{\{circleSignup\}\}/g, SITE.circleSignup)
        .replace(/\{\{instagram\}\}/g, SITE.instagram)
        .replace(/\{\{instagramHandle\}\}/g, SITE.instagramHandle)
        .replace(/\{\{email\}\}/g, "the Contact page")
        .replace(/\{\{[a-zA-Z]+\}\}/g, ""),
    });

    const html = layout(page, body, root);
    if (page.file) {
      fs.writeFileSync(path.join(OUT, page.file), html);
      console.log("built", "/" + page.file);
      continue;
    }
    const outDir = page.path ? path.join(OUT, page.path) : OUT;
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, "index.html"), html);
    console.log("built", page.path ? `/${page.path}/` : "/");
  }

  copyDir(path.join(SRC, "assets"), path.join(OUT, "assets"));
  copyDir(path.join(SRC, "data"), path.join(OUT, "data"));
  writeChatKnowledge(knowledgePages);
  console.log("Done. Open site/index.html or serve the site/ folder.");
}

build();
