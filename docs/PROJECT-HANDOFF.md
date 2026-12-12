# Taylor Intelligence site — project handoff

Updated: December 11, 2026 (America/Vancouver)

This is the starting point for Theo or another AI. Theo is new to coding and
should not need to remember the setup. Keep this file current when the code,
setup or deployment state changes. Explain commands and results plainly.

## Current status

### December 11 — SEO audit fixes (minified assets, metadata, sitemap)

A Semrush-style crawl of the five public pages found unminified CSS/JS, a
70-character homepage title, a 170-character homepage description, and the
paused `/websites/` and `/marketing/` pages (which carry `noindex, nofollow`)
still listed in `sitemap.xml`. Fixes:

- Pages now load minified copies such as `site-base.min.css` and
  `terrain.min.js`. **Edit the readable files** (`site-base.css`, `terrain.js`
  and so on), then run `node scripts/minify-assets.mjs` and commit both. The
  script runs esbuild through `npx`. `tests/minified-assets.test.mjs` fails if
  a minified copy is missing, out of date, or not the file the pages load.
- The homepage title is now “AI for formulation and manufacturing | Taylor
  Intelligence” (58 characters), matching og:title and twitter:title. The meta
  description is 129 characters; the message is unchanged.
- `sitemap.xml` lists only the three indexable pages. The paused routes stay
  reachable and noindexed, as before.

Redirects live in Cloudflare, not in this repo: SSL/TLS → Edge Certificates
→ **Always Use HTTPS** is on, and Rules → Redirect Rules has **Redirect from
WWW to root** (`https://www.*` → `https://${1}`, 301, query string kept).
Verified December 11: `http://`, `www.` and `http://www.` addresses all end at
`https://taylorintelligence.ai/` with the path kept. They can't be done in
code because static assets are served before the Worker runs.

### December 4 — homepage client logos

The homepage client row is at `/#clients`. In `green.css`, Szolyd now uses a
54px image box on larger screens and a 44px box at widths up to 600px.
The Tire X logo uses the existing outlined SVG with its original red X
(#ED1C24). Its named class in `index.html` removes the shared grayscale filter.
The logo revision starts from `e9ccce4`. All 157 tests passed. Chrome checks
at 320, 390, 601, 768 and 1440px verified the seven logos fit without overlap.
The production release branch is `codex/automotive-positioning-20261111`.
The public review link is `https://taylorintelligence.ai/#clients`.
To reopen the preview, run `python3 -m http.server 4197 --bind 127.0.0.1`
from the site directory and visit `http://127.0.0.1:4197/#clients`.

### December 4 — AWS and IBM course credentials

The homepage starts with “Operational AI for formulation and manufacturing”.
Its introduction and “Talk through your workflow” link sit below the headline.
The link takes visitors to the contact section at `#start`. Theo August
Taylor’s AWS and IBM course credentials sit on the right on desktop and
follow the button on narrower screens. The two rows each show the issuer mark
and course title, with a single divider between them at every width.
The section’s accessible label identifies Theo as the holder. Its direct link
is `/#credentials`.

Edit the headline, introduction and course titles in `index.html`. The layout
is in `automotive.css`. The two local PNGs under `assets/brands/` are the issuer
marks from Theo's certificates. Coursera verification links belong in the last
row of each shared agency footer. The five copies live in `index.html`,
`software/overview/index.html`, `principles/index.html`, `websites/index.html`,
and `marketing/index.html`. The footer styles are in `service-pages.css`.

The homepage revision starts at production commit `72c8dd559fd1`. All 157
tests passed with `node --test tests/*.test.mjs`. Chrome checked the layout,
contact button, credentials anchor and homepage footer at widths of 320,
390, 768, 1100, 1101, 1222 and 1440 pixels. Production deploys from
`codex/automotive-positioning-20261111`; verify the Workers build and the
homepage after pushing. The dated workspace contains the release receipts.

### December 4 — Theo’s Claude Academy coursework

Theo’s bio in the homepage team section (`/#studio`) links to his Claude
Academy course completion badge. The provider’s verification address comes
from the badge issued to Theo on December 4. The link describes individual
coursework. It makes no company accreditation or partnership claim.
This change starts from release `a844da1`. All 157 repository tests passed.
Chrome checks at 390px and 1440px confirmed the link fits inside Theo’s bio.
The provider’s public page showed the course, Theo’s name and the issue date.
To check publication, open
`https://taylorintelligence.ai/#studio` and follow the course title in Theo’s bio.

### November 27 — company links in sent emails

Prospect emails use [Visit Taylor Intelligence](https://taylorintelligence.ai/) for company information. Earlier messages contained the literal path `/software/`. The root `_redirects` sends that path, its slashless form and its index-file alias to the homepage with HTTP 302. These exact rules cover direct visits too. The site's navigation, sitemap and canonical tags use `/software/overview/` for the dedicated service page. Calendar and meeting links have their own destinations.

Release base was `6cc63af` on `codex/automotive-positioning-20261111`. Run `node --test tests/*.test.mjs`. After the release build, verify the old URL returns a redirect to the root and the homepage and service overview each return 200. The Taylor Intelligence site note in the Brain holds the deployment receipt.

### November 19 — restore the private-preview publication boundary (approved release)

The formula-driven manufacturing release is verified live at commit
`2d3b70a7d73ccda4bfb74b131c8f0d1d4c8c4769`, with a successful Workers build on
November 18 at 19:10:46 UTC. Canonical pages matched that source on November 19.
That release inadvertently restored the Big O preview portfolio card and both
screenshots previously excluded by the November 17 privacy repair.

This isolated correction removes only that card from the homepage's hidden
Websites section and `/websites/`, and restores the two screenshot exclusions in
`.assetsignore`. Raw captures remain in source for recovery. The Big O client
logo, all other portfolio cards, new formulator positioning, hidden service
sections, route noindex settings and retired-offer protections are preserved.

Theo explicitly approved publication on November 19: “yes approve both.
publish the ti fix and the private big o update, verify both and update the
brain.” Publish this exact correction by fast-forwarding the existing
`codex/automotive-positioning-20261111` release branch; a branch push can deploy
before PR merge. PR24 remains the existing integration review against older
main; no unrelated historical main merge is part of this repair.

The accompanying release receipt records the exact published commit, successful
build and canonical readback. Before claiming a release verified, both HTML
routes must have no preview URL or screenshot references and both
`/assets/work/big-o*.webp` requests must no longer serve image content.
The private Big O preview is a separate authorised deployment.

Verification: `node --test tests/*.test.mjs`. The added regression tests protect
all public HTML and deploy exclusions against a future branch rollback. The
maintenance handoff records responsive checks and exact source hashes.

### November 18 — formula-driven manufacturing / Agentic as a Service pivot

Theo directed a temporary public-offer pivot to **Agentic as a Service for
formula-driven manufacturers**. The homepage hero, Agentic section, team
description, contact copy, metadata and structured data now speak to practical
agents for formulas, specifications, batch records, SDSs, COAs, technical
answers and qualified requests. The `/software/` route now presents the same
offer and its human-approval boundaries.

The homepage Websites and Marketing sections are retained in source but hidden.
Their routes are retained for recovery but carry `noindex, nofollow`; they are
not linked from the homepage. The former shared Services menu is hidden across
the static pages; the homepage has the single **Agentic as a Service** link.
Do not delete the paused material or describe the change as a live deployment
until the local checks, commit, push and canonical-site verification are done.

Positioning source: the Taylor Intelligence Brain's November 18 formulator-call
research. The target includes Canadian formula-driven manufacturers in natural
health products, cosmetics, cleaning and industrial chemicals, coatings and
construction chemicals. Keep claims conservative: agents assist with approved
information and repeatable workflow; the customer's team retains formulation,
pricing, compliance and customer-commitment approval.

The November 11 revision makes Taylor Intelligence specific to AI and marketing
for automotive repair, tire and service shops. The implementation and local
checks are complete. The hero reads “AI & marketing. Built for automotive.”

Release branch: `codex/automotive-positioning-20261111`. The portable source
package includes `release-receipt.json` with the exact commit, deployment checks
and canonical-site verification. Check that receipt or current GitHub checks
before describing a source copy as live; source files alone are not deployment
proof.

### November 11 hero spacing correction

The headline now sits within the raised left curve instead of below it. The
supporting paragraph has a wider column, larger type and its own vertical offset
below the curve's right edge. The desktop button fits its label; phones retain
the full-width button. The headline wording and other sections are unchanged.

`automotive.css` owns this layout. The panel's `--hero-top` controls the headline
inset; the intro offset follows the existing 18vh curve height. Reset that offset
in the single-column layout at 1100px. The stylesheet URL in `index.html` has a
version query so returning visitors receive the correction.

Visual and overflow checks passed at 320×740, 390×844, 800×1000, 1150×1000,
1280×720, 1440×900 and 1920×1080. The contact button scrolled to the contact form
on a 320px phone viewport. No form was submitted. This CSS-only correction does
not change APIs; the earlier 153-test result remains the baseline test record.

### November 11 Big O portfolio addition

Big O Tires Victoria now appears immediately before Tire X on the homepage and
Websites page. Its card is explicitly marked **Test site** and opens
`https://taylorintelligence-test.ca/big-o/?location=victoria`. The preview image
is a fresh capture of that public page at 1440×1000, saved as responsive WebPs
in `assets/work/big-o.webp` and `big-o-720.webp`.

Tire X's retired preview URL was replaced by the verified live site,
`https://www.tirexcanada.com/`, and its card is labelled **Live website**.
The first row is Big O, Tire X, Stone Design; Szolyd and Knot Normal remain in
the second group alongside the project invitation. No existing project was
removed. Both grids use the existing responsive styling. Checks covered both
pages at 320, 800 and 1440 pixels with the correct card order and no horizontal
overflow; the homepage expansion still reveals the remaining projects.

### November 11 CCT logo addition

Added CCT — Cross Canada Tire Wholesaling to the homepage client row, after
Tire X and Big O. The row has seven logos on desktop and three columns on
phones with the final mark centered. Named logo styles preserve the original
brands when the order changes.

`assets/logos/cct.svg` is the existing black/red CCT vector from the Tire X/CCT
source, copied without modifying its artwork. Original filename:
`assets/img/cct-logo-red.svg`; SHA-256:
`7762b3b5564af65cf5ffe943034e723ddf6e4a5edde562f59a8d45bd4f1310fd`.
No CCT website project or results claim was added. All seven logos loaded and
no horizontal overflow was found at 320, 390, 800 and 1440 pixels. The original
SVG hash and XML parse were verified. The release receipt records the published
commit for this addition.

Local verification of the preceding automotive revision completed November 11:

- All 153 existing Node tests passed.
- All 206 checked local asset and link references resolve.
- Browser checks covered the homepage and Websites, Marketing, Software and
  Principles at 320, 800 and 1440 pixels wide: no horizontal overflow, missing
  loaded images or remaining Education navigation links.
- The mobile navigation was reviewed at 390 pixels wide.
- Independent source review found no actionable issues.

These checks do not establish a production deployment or real form delivery,
payment completion or appointment booking.

Current editing copy:

`/Users/theotaylor/Documents/Codex/2026-11-11/make-the-taylor-intelligence-site-specific/work/ti-site`

Public site: <https://taylorintelligence.ai/>

Repository: <https://github.com/theot865-hub/taylor-intelligence-site-v4>

This revision starts from `469c3f752955df4b6d5c701e85ea95ff963af2e3`, the
source already served by the site when this task began. It includes the vault
small-screen scrolling fix from PR #23. At the start, repository `main` was
`0bd84cbcc4057c35a01516b3efc78c9341aaf3ea`; source control and the served
version therefore differed. Verify their current state before future work.

## What changed and what stays

- Publicly lead with Agentic as a Service for formula-driven manufacturers.
  Websites and Marketing are temporarily paused, retained in source and not
  publicly promoted. The separate vault stays available.
- Write for formula-driven manufacturers: approved technical documents,
  quotes, requests, batch records, SDSs, COAs, specifications and operational
  follow-through. Do not imply autonomous formulations, compliance decisions,
  pricing or customer commitments.
- Remove Education as a marketed service and remove the homepage education
  section and its navigation and sitemap entries. Do not restore AI Intensive.
- Keep the established TI identity, monochrome terrain, curved panels,
  typography, responsive layout and existing service structure.
- Keep portfolio claims truthful. Work for nonautomotive clients stays labelled
  as that work. Do not turn illustrative software screens into product claims.
- Keep existing prices and contact destinations unless separately requested.
  Website design is CAD $1,500, with CAD $500/month maintenance and SEO billed
  separately from launch. Software and agent services are individually scoped.

`/education/` is now a support notice for the retired AI Intensive, rather than
a promoted service. It remains reachable for historical links and payment
returns, with `noindex, nofollow` and the existing receipt script. The retired
campaign, booking and thank-you routes also remain for prior visitors.

The existing production `AI_INTENSIVE_RETIRED=true` setting blocks new intensive
checkout and legacy lead creation. Historical payment confirmation and private
operational receipt handling must remain intact. This revision does not delete
customer records, refund payments, cancel appointments or reopen the programme.
It does not change credentials, provider accounts or Cloudflare account settings.

## How the site works

This is plain HTML, CSS and JavaScript. There is no frontend framework, package
installation or build step needed to edit text and preview the static pages.
Cloudflare serves the files and runs a separate Worker for existing API routes.

| File or directory | Purpose |
| --- | --- |
| `index.html` | Homepage sections, team, contact form and portfolio |
| `websites/index.html` | Website services, portfolio, price and FAQs |
| `marketing/index.html` | Automotive marketing services |
| `software/index.html` | Software as a Service and Agentic as a Service |
| `principles/index.html` | Approach and principles |
| `vault/index.html` | Separate vault page; preserve its scrolling fix |
| `education/index.html` | Retired programme support notice and payment returns |
| `ai-intensive/` | Retired routes, shared historic assets and receipt handling |
| `site-base.css`, `green.css`, `service-pages.css`, `mobile.css` | Shared design and responsive styles |
| `automotive.css` | Homepage hero layout and responsive automotive heading |
| `terrain.js`, `green.js` | Background motion, navigation and page interactions |
| `lead-form.js` | Existing enquiry-form behaviour and source metadata |
| `assets/` | Logos, work examples, service illustrations and local fonts |
| `sitemap.xml`, `robots.txt`, `_redirects` | Discovery and legacy routing |
| `worker/`, `wrangler.jsonc` | Cloudflare APIs and deployment configuration |
| `tests/` | Existing Node regression tests |
| `.assetsignore` | Files excluded from public static hosting |

Headers and footers are duplicated in the HTML files; there is no shared
template compiler. When changing navigation or shared business descriptions,
update each active agency page consistently. Keep metadata and JSON-LD aligned
with the visible copy. Check all affected pages, not just the homepage.

## Edit and preview

Start in the editing copy, then inspect the current branch and changes:

```sh
git status --short --branch
git log -5 --oneline
```

Do not overwrite unrelated changes. A new AI should read `AGENTS.md`, this
handoff and the current diff before editing. Historical README sections describe
past designs and offers; this handoff's current direction takes precedence.

For a static preview, run this from the site directory:

```sh
python3 -m http.server 4183 --bind 127.0.0.1
```

Open <http://127.0.0.1:4183/>. Leave that terminal running; Control-C stops it.
If the port is already occupied, check whether a preview is already running or
choose another unused port. Refresh after an edit; hard-refresh if assets look
cached. Test the affected desktop and phone layouts.

This server does not run Cloudflare APIs or reproduce its redirects. Form,
checkout and external booking destinations remain real services: inspecting
their appearance does not require submitting a message, payment or booking.

Run the existing regression suite from the site directory:

```sh
node --test tests/*.test.mjs
```

Also inspect links, image loading, navigation, text wrapping and horizontal
overflow. JSON-LD must parse. Record what actually passed and any remaining
limitations; a static preview alone does not prove production API behaviour.

## Publication and recovery

The existing Cloudflare Worker is `taylor-intelligence-site-v4`. Its configuration
serves this directory as static assets and uses `worker/checkout.mjs` for APIs.
Use the existing repository and deployment path; do not register a replacement
site or recreate production resources to publish a copy change.

**A branch push can deploy to the public domain before a PR is merged.**
Cloudflare Workers Builds has previously run `npx wrangler deploy` for
nonproduction branches. A draft PR is not a publication barrier. Complete the
code, checks and review before any authorized push, then verify the actual build
result and canonical URLs. Changing the build settings is separate work; this
revision does not authorize or perform that account change.

Keep secrets out of source, output files and handoff packages. Preserve existing
bindings and the retirement setting. `README.md`, `docs/`, `AGENTS.md`, tests,
Worker source and private configuration must be excluded from static assets.

The full source baseline for this change is
`469c3f752955df4b6d5c701e85ea95ff963af2e3`. For recovery, inspect the revision's
diff against that commit and prepare a targeted revert that preserves later
work and the vault scrolling fix. Do not blindly reset a shared branch or
redeploy an older checkout that predates programme retirement.

## Giving the project to another AI

Provide the complete source together with this handoff and `AGENTS.md`; a single
homepage file is not the whole site. Include the final commit, deployment status
and validation results. Exclude `.git`, dependencies, local caches, credentials
and customer data from a portable package.

A useful starting instruction is:

> Read AGENTS.md and docs/PROJECT-HANDOFF.md, inspect the current Git status and
> diff, then continue the requested change. Preserve the Agentic-as-a-Service
> positioning, paused-offer recovery path, retired programme safeguards and
> unrelated work. Keep the handoff current.
> Report clearly whether the result is local, pushed or verified live.
