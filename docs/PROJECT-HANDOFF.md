# Taylor Intelligence site — project handoff

Updated: December 15, 2026 (America/Vancouver)

This is the starting point for Theo or another AI. Theo is new to coding and
should not need to remember the setup. Keep this file current when the code,
setup or deployment state changes. Explain commands and results plainly.

## Current status

### December 15 — approved desktop design

Theo approved the desktop comparison and requested publication with mobile
unchanged. The site change is `ebcda65f842398137d2f1441a8408070dad2ebfc`.
The previous verified release is `ff77cf0791d900f477a31817cf859bdf9653a4f0`.
The production branch remains codex/automotive-positioning-20261111. A push
can deploy before draft PR 24 is merged. Verify the exact Workers build and
public files before treating the release as live. The separate release receipt
records those results. For rollback review a targeted revert of the site
change, preserving any subsequent edits.

- Update the desktop palette, outlines and wave tint in agency-theme.css.
  In automotive.css one button uses the Route 6 poster alongside the
  headline. The two linked personal course marks sit underneath, with
  orange for AWS and blue for IBM. The 1100 px compact layout is unchanged.
- The six agency pages reference the new cached CSS version. No video
  files, playback logic, forms, offer details or course URLs changed.
  After CSS edits run `node scripts/minify-assets.mjs`, then
  `node --test tests/*.test.mjs`.
- Local checks passed for 174 tests, 240 desktop layout samples and 108
  palette checks. Eight mobile and tablet captures matched the prior CSS
  in Chrome and WebKit. The comparison viewer starts on After and allows
  switching to Before. Only this private viewer disables forms and external
  links. Before release, Chrome and WebKit also matched the active mobile
  CSS and screenshots in 22 comparisons across the six pages. A moving
  spinner inside the distributor video was excluded from pixel comparisons.
  The paused video markup and geometry were checked separately.
  No physical phone test, submission, audio or movie playback in this review.
  For future automated media checks mute all players before starting them.
  Earlier playback tests were audible through Theo’s headphones.

### December 14 — graphite panels, mobile scrolling and portfolio cleanup

The site change is `013843b3b08eccb3d994c9b1e009fc36f887c434`.
The previous verified release is `6d78f809abfa4d056d72cf92435093b875584bec`.
Both layouts ship together on codex/automotive-positioning-20261111
via Cloudflare Workers Builds. Check the exact build and the separate
release receipt before treating a revision as live. PR 24 can remain draft.

- The six agency pages share agency-theme.css after mobile.css. On desktop,
  --sheet and --rim set the charcoal and fine grey edge. The header path
  and the outer mask retain their outlines as the panel scrolls. Keep
  service introductions in the grid below the curve. Homepage type and
  the two clickable personal course records live in automotive.css and green.js.
- Mobile uses one document scroller. Avoid overflow-x hidden on body and
  sudden height breakpoints. In a 390 px Chrome test the old 698 to 702 px
  resize shifted the footer 40 px. The same change now moves it 4 px.
  Mobile terrain pauses during scrolling and resumes after momentum settles.
- /portfolio redirects to /websites/. That noindex page previously served
  a price twice and a purchase link. It now shows four past projects and
  a contact form. Keep price, care plan, sale FAQs, and checkout links off
  public pages. The Stripe account, historical receipts and APIs are unchanged.
  Earlier pricing notes below are historical. Crawlers may hold older copies.

Run node scripts/minify-assets.mjs after shared asset edits, then
node --test tests/*.test.mjs. Local verification passed 174 tests,
240 responsive layouts, 156 desktop layouts, 108 palette checks, video
playback and navigation. Chrome simulated touch swipes and mobile WebKit
used programmatic scrolling. No physical handset or form submission.
Recheck /websites/ and /portfolio on the live domain with redirects followed.
For recovery review a targeted revert of the site change and preserve
later work. Reverting the entire change would also bring back the offer.

### December 14 — homepage guarantee and visible mobile credentials

The site update is `bed7be253fad51bb7ee22f25c49743df22a2c7a0`.
It follows the verified `ebd4820d79ccc7e97d9a1eb225c45b4b87b21c41` release.
Both layouts link the one-point offer directly to /distribution/#guarantee
from the opening. This refers to one percentage point of gross margin for
distributors within 60 days. The measurement rules are unchanged. Desktop
keeps its two course cards with a shorter introduction beside them.

The new course link in index.html shows the AWS and IBM marks beneath the
mobile wave. The link opens #credentials, where both records and the Claude
Academy course are available. These are individual course credentials.
The two images reuse the existing assets and mobile logo filters. The
opening fits 342 × 726 with 170 px for the wave. Allow a short scroll on
the smallest screens. The compact directory, video choices and video
delivery code are unchanged.

Edit automotive.css, regenerate with node scripts/minify-assets.mjs and
run node --test tests/*.test.mjs. Local checks passed for 172 tests and
240 viewport samples. Chrome and WebKit verified both logo taps, issuer
destinations, the guarantee anchor, desktop placement and video playback.
Check the separate release receipt for production verification. To undo
only this update review a targeted revert of the site update above.
Preserve the earlier video delivery fix.

### December 14 — manufacturers, distributors and a new phone layout

**Live verification and video controls, December 14.** The first release
`d33724b7cd14f9756b16e9135169c82c3b2bfd69` passed Cloudflare build
152171641756. Both layouts appeared on the public domain. Chrome and
WebKit passed 240 layout checks after the release propagated. The host
initially returned entire MP4s when Chrome requested part of a video,
so skipping ahead could restart playback.

The playback fix is `bd46053eadf1651342d5e092dc976ffe0ba6c44b`.
Only the three exact video paths in `wrangler.jsonc` need this handling.
`worker/video.mjs` streams the requested bytes. When replacing a film,
update its byte count there and check the route if the filename changes.
The static asset binding can omit the length. The tests compare the table
to the MP4s. All 170 tests passed. The local Worker returned HTTP 206
and matching bytes at the start, middle and end of every movie. Chrome
and WebKit could seek, resume and finish. Repeat these checks against the
public origin after deployment and retain the separate release receipt.

**December 14 release.** Both layouts share the same site at
https://taylorintelligence.ai/. The reviewed site source is
`699c894be85e106021972848e19420dda216e9bf`. The accompanying documentation
commit adds this handoff. Production follows the existing
`codex/automotive-positioning-20261111` branch (PR 24). It can deploy without
merging to main. The previous production source was
`10b721caf4acd68c2bf504f03a082ad359c59015`. For recovery review a targeted
revert of the relevant commits and preserve later changes. Revert the
video routing together with the site if removing these three movies.

The current audience is manufacturers and wholesale distributors. This
supersedes older automotive and formulation-only positioning in the setup
notes. Keep the desktop geometry, dark mobile layout, small Route 6 cover,
asymmetric wave, animated birds and expandable Past clients button.

**Short mobile home, December 14.** At up to 1100 CSS pixels the homepage
now ends in a compact directory. The title, demo and buttons use more
vertical space. At the marked 342 × 781 viewer size the embedded site is
726 px tall. The hero fills that height and the footer adds 344 px. The
wave has 179 px of its own. The two artwork links use warehouse.svg and
factory.svg in assets/services. The rest of the links sit in three rows.

- In automotive.css, fragment targets show the existing content on demand.
  What we do opens /#software, Our team opens /#studio with the credentials
  underneath, Credentials opens /#credentials directly and the workflow
  button opens /#start. The contact form, direct links and booking URL
  remain accessible. The Home link restores the opening. Other pages and
  the desktop sections keep their original layout. An older browser without
  CSS :has support falls back to showing the sections in the document.
- Home uses one button (#film) and one native dialog (#film-player). The
  small map thumbnail is unchanged. At launch, the compact player selects
  the 80-second AgAAS-Mobile-09-720p.mp4 portrait edit at 720 × 1280 and
  30 fps (21.89 MB), copied directly into media/video/agaas-09-mobile.mp4.
  The portrait poster comes from 65.15 seconds of the mobile 4K master.
  Desktop uses the existing cut 08 at 1920 × 1080 and 60 fps (22.91 MB).
  Both use the electronic score. Keep the two master films outside the site.
- green.js chooses the matching framing at launch. Resizing while the film
  plays leaves it running. Reopening across the breakpoint selects the new
  format. Closing on the same device preserves the time. Both files use
  preload="none". The local viewer streams from the loopback server.
  The standalone HTML contains both cuts for offline review.

- `mobile.css` defines the dark background, text, subtle borders, field and
  button colours at widths up to 1100px. The same palette applies to the
  retained noindex agency pages. The demo keeps its existing dark console.
  `automotive.css` covers the homepage wave fade, monochrome client and course
  marks, credential arrows and the distributor offer. White buttons mark
  primary actions. The offline viewer also uses dark controls in mobile mode.
  Existing logo assets and course verification destinations are unchanged.

- At 1100 CSS pixels and below the home page has a dark, flat header and
  opening, solid type and one workflow link. The dot field is drawn on its own
  canvas in `terrain.js`. It settles within four seconds or starts still for
  reduced motion. It now dips on the left and rises to a higher ridge on
  the right. The desktop landscape initializes only at wide widths.
- A small sky canvas above the mobile headline uses the same wing shape as
  desktop. It continues flying after the wave settles and stops when off
  screen, paused from the footer or hidden. Reduced motion shows a still.
- The Past clients button under the workflow link opens the original seven
  logos in place. `green.js` derives its miniature logos from that grid.
  Keep the source images and their alt text in `#clients`.
- At phone and tablet widths, `green.js` moves `#credentials` below the two
  bios in Our team. The footer also links directly to all three courses. AWS and IBM rows
  reuse the corresponding footer verification addresses via `data-issuer`.
  The Claude Academy link moves from Theo’s bio. The titles belong to Theo.
  Direct link `/#credentials`. The offline viewer can also start at this
  section when opened with `#credentials`. External links are disabled only
  in that viewer. A wider window restores the original desktop placements.
- The illustrated service cards switch to simpler text and links.
  Check `automotive.css` for the home page and `mobile.css` for the
  shared menu, type, forms and footer. Desktop keeps the curved panels,
  visible clients, course titles and both workflow illustrations.
- Home, Distributors (`/distribution/`), Manufacturers
  (`/software/overview/`) and Principles share the revised headings, menu
  and footer structure at both sizes. Both layouts use the same December 14
  copy. The two paused offers are absent from the
  homepage source and remain on their own noindex routes. Retain the existing
  company redirects, form handling and private portfolio boundaries.
- The distributor page uses the supplied 114-second MP4 and poster. The
  interactive walkthrough at `/distribution/demo/` uses the shared fonts,
  mobile captions and a summary for reduced motion. The data is fictional.

**Offering.** The published wording specifies one percentage point of gross
margin in 60 days. The distributor page describes agreeing the scope,
baseline, measurement method and fee in writing before work begins.

**Local review.** Serve the site root on loopback with HTTP byte-range
support to check video seeking. The separate preview's page picker and
disabled external actions are review tools only. Leave forms unsubmitted
during checks. After edits regenerate minified files and their manifest
with `node scripts/minify-assets.mjs`.

**Checks on December 14.** 165 tests passed with
`node --test tests/*.test.mjs`. Chrome and Playwright WebKit covered six
routes at 20 sizes between 320 and 1440 pixels (240 layouts), along with
menu taps, keyboard, direct links, proof, video, demo controls and rotation.
A separate 60 checks across six pages at five compact widths in both
engines tested solid text/background contrast, dark surfaces and field focus
indicators. These automated samples do not cover text inside images or video.
Desktop opening geometry matched the previous version in Chrome at 1101
and 1440 px. Both video files decoded fully. Directory links, returning
home, form state and portrait/wide source changes were checked in both engines.
The film tests cover launch, pause, reopening, seeking, ending and return
to the same layout in Chrome and WebKit.
Checked course placement, link destinations, full-row hit areas and the
direct anchor. No requests to the external issuers were needed. At the marked 342 × 781 viewer
size, both engines passed flight, wave settling, footer pause, reduced
motion, button activation and all seven logo checks.
The service menus now use the same five links as Home. Both engines passed
the standalone viewer checks. No physical phone test or live delivery test.

**Release verification.** Check the Cloudflare Workers Builds result
for the exact release head and compare the public HTML, minified assets,
posters and videos against the release files. Check byte ranges and actual
playback on both sides of the breakpoint. The separate release receipt
records the build and domain verification. A local test or Git push alone
does not establish what the domain serves.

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
| `websites/index.html` | Archived portfolio and contact form, no pricing |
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
