# YTBOOB.NET

A lightweight, static video-discovery site served from Cloudflare Pages, with a Cloudflare Worker for the community-submitted YouTube directory and aggregate traffic counters.

## Project layout

- `public/` — deployable HTML pages, styles, browser scripts, robots policy, sitemap, and static assets.
- `src/worker.js` — `/directory` server rendering and `/api/stats`; the `Counter` Durable Object stores directory entries and aggregate counters.
- `wrangler.jsonc` — Worker, static asset binding, Durable Object migration, and custom-domain configuration.

Keep published links rooted at the existing routes (`/`, `/fails`, `/animals`, `/work`, `/sports`, `/weird`, and `/directory`). When adding or removing a public landing page, update `public/sitemap.xml`, its canonical URL, page title, description, and internal navigation together. The query-driven directory is a useful browse page; it is not a substitute for individual, crawlable video watch pages.

## Local checks and deployment

1. Preview the static files with a local static server using `public/` as its document root.
2. Test the Worker and Durable Object locally with `npx wrangler dev`.
3. Deploy the Worker with `npx wrangler deploy`.
4. Configure Cloudflare Pages to use the `main` branch, no framework, no build command, and `public` as the output directory. Attach `ytboob.net` to the Pages/Worker deployment as configured in Cloudflare.
5. After deployment, verify `/robots.txt`, `/sitemap.xml`, `/favicon.svg`, `/site.webmanifest`, `/404.html`, `/directory`, and `/api/stats` over HTTPS. Check canonical URLs, mobile layout, keyboard navigation, and each outbound YouTube link.

`public/_headers` sets basic response hardening and revalidation-friendly cache rules for Cloudflare Pages. Update cache rules when introducing fingerprinted assets or changing the deployment platform.

## SEO maintenance

- Each indexable landing page should have a unique, accurate `<title>`, concise description, absolute canonical URL, one descriptive primary heading, and useful links to related pages.
- Keep Open Graph metadata consistent with the visible page content. Do not claim that the site hosts or owns third-party videos; submissions link to YouTube.
- Keep `public/sitemap.xml` limited to canonical, indexable landing pages. Do not add search-result query strings, error pages, or fragment URLs.
- The community directory is dynamically rendered and does not create a dedicated watch page per video. Avoid adding VideoObject markup or video sitemap entries until the site has a stable, crawlable watch URL and verified video metadata.
- Search engine indexing and ranking are not guaranteed. Review Search Console coverage and sitemap status after the domain is verified.

## Public configuration and privacy

`public/config.js` contains public settings only. Never put API keys, credentials, or other secrets in browser-delivered files. Configure affiliate tags and external support/sponsor destinations only after verifying eligibility, trademark clearance, payment terms, and the required disclosures. Review the privacy and terms pages whenever analytics, advertising, or data collection changes.

## Traffic counters

`GET /api/stats` returns aggregate counters. Daily boundaries use UTC. Daily unique-browser counts are based on a random browser-local identifier and are estimates, not verified people; public counters may include automated traffic. The Durable Object retains the counter and directory data.

### Acquisition attribution
`GET /api/stats` includes `sourcesToday`, aggregate UTC pageview counts by broad referral source. The client sends only an allowlisted category, never the raw referrer URL. These are pageviews (including internal navigation), not verified human sessions; missing referrers appear as direct traffic. Tracking starts at deployment; historical sources cannot be reconstructed.

### Growth and cost controls
Fitness resources are separately crawlable at `/fitness`. Interaction telemetry requests opt into a 204 response to skip reading all totals; existing clients still receive statistics. `GET /api/stats` retains the existing response format. Measure ad revenue per 1,000 human sessions using provider-reported earnings and site analytics, not iframe requests. No ad placement changes in this revision.

### YouTube candidate import (local only)
Set the environment variable `YOUTUBE_API_KEY` using a restricted YouTube Data API v3 key. Run `python tools/youtube_review_import.py --target 20000 --budget 5000` from the repository root. Output is a resumable pending human-review queue, not a published catalog. The target is a ceiling, not a promised result. Review each video before publication. Run with `--refresh` before 30 days or delete API-derived metadata, including local exports and backups, within the required period. A scheduled refresh is not installed. Never commit the queue or API credentials. Metadata screening does not verify visual content or actual playback.

### Ad density test (2026-12-03)
Retain the existing Native Banner and one Social Bar initialization per age-acknowledged page. Homepage and full directory each have at most one 300×250 display placement; the low-yield rail and responsive banner placements are disabled without deleting their endpoint configuration. Compare equivalent reporting windows, measuring provider-reported revenue per 1,000 site visits, impressions by zone, retention and Worker invocations. Do not refresh ads or generate traffic artificially. The changes reduce ad requests but do not guarantee higher earnings.

### Popunder pilot (2026-12-03)
Adsterra approved placement 32629394; owner-supplied tag. The loader appends the tag to the head only after age acknowledgment on the homepage and directory, with a rolling 24-hour browser-local initialization cap. This does not enforce impression frequency once the vendor script runs: configure the provider's cap to one impression per visitor per 24 hours in Adsterra. No custom popup, click interception, auto redirect, or refresh logic. Measure the pilot by revenue per visit and retention, and disable it if the vendor's behavior is intrusive. Medical and fitness resource pages are excluded.

### Optional isolated feed harvester
See [harvester/README.md](harvester/README.md). Separate review database, hard external request budget, authorization required, no automatic publication. Production Worker configuration unchanged.

### Placement measurement pilot (2026-12-04)

Remove the active 300×250 display rectangle from homepage, directory and fallback following publisher placement reports showing negligible yield. Existing native and Social Bar tags and conservative popunder cap are unchanged; existing ad-frame endpoints remain for rollback. Only homepage and directory initialize ads. The age gate sends a best-effort minimal eligible-pageview event after acknowledgment; `eligibleToday` in `/api/stats` is an aggregate UTC counter, not a human session or a confirmed ad impression. Compare matched date windows of provider-reported revenue per visit, placement RPM, eligible pageviews and retention before further changes. No ad refresh or synthetic impressions.

### Emergency ad suspension (2026-12-04)
User reported navigation redirecting to advertising. Temporarily remove all mounted third-party ad scripts and frames, return uncached 410 for legacy ad-frame endpoints, and enforce same-origin-only scripts on homepage and directory responses. Preserve normal navigation, YouTube frames, catalog and counters. Previously opened browser tabs must be closed or refreshed. Do not re-enable direct-page Popunder/Social Bar tags without isolated testing. Actual provider responsible is unconfirmed.

## Feed layout and advertising
The directory now uses 24-item pages, a responsive video grid, search and category navigation, and one active embedded player at a time. The entry screen is an acknowledgment, not independent age verification. Production configuration enables the ad engine with DIRECTORY_ADS_ENABLED=true. Set the variable to false and redeploy for an emergency kill switch. Enabling the switch does not establish eligibility under YouTube terms, applicable law, or advertising-network placement rules. Approved layouts reserve up to 12 labeled placements per page, lazily load near the viewport and remove timed-out units. Social bar, popunders and iframe popup privileges are disabled. Test ad fill and click behavior before enabling production inventory.

Ad delivery troubleshooting: use /directory?addebug=1 and inspect the developer console for per-format states. A nested creative iframe is not proof that the provider has filled the placement. Use only one existing placement code per page; additional inventory requires separately issued placement codes. The native unit is requested first. Provider script errors and units with no detectable creative are removed; cross-origin frame fill cannot be certified by the browser. Do not remove sandbox restrictions to restore fill. Confirm the ads.ytboob.net frame host and iframe integration with Adsterra support if blanks persist.

Revenue-focused production preset: DIRECTORY_AD_FORMATS=native,rectangle. The December 1–5, 2026 placement report showed these were the only nonintrusive placements with meaningful reported revenue. Other display formats can be individually restored after measured performance justifies it. This is an inventory experiment, not a repair of provider-side fill or a guarantee of revenue.

### Single-view monetization (2026-12-11)
Legacy `view=ad-free` and `view=ads` browsing URLs redirect to the canonical route without losing filters. The PayPal support configuration and entry-mode selector are removed. Prior unexpired adult acknowledgments migrate to the standard view. The two registered TrafficStars feed placements remain enabled; the second loads near the viewport, and no placement repeats on the page. The global ad kill switch remains. Do not restore previously suspended redirecting scripts or add duplicate zone IDs. Additional providers require current approved zone tags, isolated browser validation and a placement-policy review. Provider-reported revenue per thousand sessions and confirmed impressions, not client-side script loads, determine whether a change improved revenue. YouTube's independent-value and player advertising rules still apply.


### SEO and mobile placement optimization (2026-12-11)
Preserve established homepage and directory URLs, explicit-content labeling and age notice. Use unique category title tags, first-page editorial context, a crawlable original source-evaluation guide, and consistent category links. The guide is not a claim that every video has been reviewed. The first ad remains below a complete content row; on two-column mobile layouts, the second is requested near the second row, on wider screens near the third row. Each existing provider tag is used once per page. A visible substantial creative image counts only as a local observation, not a provider impression; iframe fills remain unconfirmed. No additional child IDs are individually mounted. For more MasterSpot inventory, obtain the actual parent scripts and confirm device and content eligibility first. Compare provider-reported revenue by solution and device.


### TrafficStars parent inventory (2026-12-11)
Site ID 93919; owner supplied the following parent solution IDs:

| Parent | Placement | Type |
|---|---|---|
| 5222255 | YTBOOB Video Shorts | In-Stream / Video Shorts |
| 5221347 | Directory In-Feed Native | MasterSpot / Custom native |
| 5221329 | Directory Top Native | MasterSpot / Custom native |
| 5221327 | Directory Top 300x250 | MasterSpot / 300x250 |
| 5221320 | In-Feed 300x250 | MasterSpot / 300x250 |

Existing native SDK tokens in `public/feed-ad-engine.js` are not yet independently mapped to these numeric parent IDs. Verify the generated parent integration snippets before adding or renaming slots. Do not mount child spot IDs as separate ad units.

The owner supplied the Video Shorts SDK URL `https://cdn.tybacogytygogi.com/sdk/v1/video.shorts.js` and spot token `cf3b50c1fe5c462ca869626a60c84f85`. The matching VAST endpoint is `https://tybacogytygogi.com/do2/cf3b50c1fe5c462ca869626a60c84f85/vast`. They are documented here but not activated. The SDK and VAST are alternative integrations, not two simultaneous requests for the same slot. Use Shorts on an eligible dedicated vertical feed, with separate ad container and visible disclosure; never inject ads into or require ads before YouTube playback. For a conventional gallery, request a Video Outstream MasterSpot instead. Keep placeholders out of live tracking parameters and use only coarse placement labels, never visitor IDs or sensitive search terms. Validate ad behavior, privacy/consent requirements, provider and content-platform policies before enabling. Official guide: https://trafficstars.com/faq/articles/video-ad-formats-for-publishers.


### OneTag integration (2026-12-11)
Owner supplied active OneTag parent 5222268 (site 93919) and generated SDK code. `ONETAG_ENABLED=true` enables the independent OneTag loader on normal homepage and directory pages after age acknowledgment, provided `DIRECTORY_ADS_ENABLED=true`. Set either flag false to stop loading it on new navigations. The dashboard controls Popunder, Interstitial, Video Slider and In-Page Push; no duplicate standalone push is installed. The CSP permits the supplied exact SDK script URL, not arbitrary scripts or ad frames. Any additional required provider origins must be verified rather than relaxing the policy indiscriminately. SDK loading is not evidence of a paid impression. Review frequency caps, user consent requirements, privacy disclosure, mobile behavior, and unexpected navigation before expanding placement. Age acknowledgment is not ad consent; a suitable consent solution must be applied where required. Other new inventory: 5222262 Custom Native 2x2, 5222260 728x90, 5222263 standalone In-Page Push; integration codes not supplied.

### Custom Native MasterSpot 5222262 (2026-12-11)
Owner confirmed token `4bcd722c0cbf403f946d0a0a7afd2e94` belongs to Custom Native 2x2, desktop and mobile. Enabled as `additional` in the directory display engine, once after a separate content row on both device classes. Uses the supplied SDK/domain and responsive native attribute. Remove `additional` from DIRECTORY_AD_FORMATS to disable independently. No additional SDK origin or frame permissions were granted. Confirm paid impressions and visual layout in provider reporting and a live browser.

### Desktop leaderboard 5222260 (2026-12-11)
Confirmed owner-provided token `68b90fef7ac5493c84c140ff63db2156` for the 728x90 desktop banner. The header loader is enabled for normal homepage and directory HTML when both DIRECTORY_ADS_ENABLED and HEADER_BANNER_ENABLED are true. It requests once after the age notice is acknowledged, on fine-pointer desktop viewports at least 800px wide with 728px available in the parent. Reserves a 728x90 creative area, no mobile request, no native-only attributes, no new provider origin or frame exceptions. SDK load errors hide the slot. A request counter is not a paid impression. Disable HEADER_BANNER_ENABLED independently if required. Validate live delivery and consent requirements.

### Organic traffic recovery (2026-12-11)
Search Console showed a substantial directory-specific click decline across Dec 8–10 relative to Dec 5–7, coincident with a Google ranking update. This is correlation, not an established penalty. Preserve established URLs and honest content labels. Live audit confirmed indexable 200 responses and found heading-level skips and a short category description. Corrected card heading levels, placed the directory H1 before the contest H2, expanded the short description, and added useful full-directory navigation around the homepage featured results. Ad configuration is unchanged; assess intrusive ad exposure separately using actual retention and revenue data. Avoid manipulating search rankings or publishing thin duplicate pages.

### Traffic recovery experiment (2026-12-11)
The December 8–9 Google spam update coincided with the earlier directory-specific search decline; this is not proof of a manual action. Pause intrusive OneTag (popunder, interstitial, slider and push) with ONETAG_ENABLED=false. Keep existing native/display placements and desktop banner; do not enable additional formats during the baseline. Re-enable only following review of actual visits, internal pageviews, provider earnings and ad behavior, not automatically. The pause cannot reverse historical ranking changes instantly. Disable ads on degraded catalog responses. Add accurate missing metadata and useful fitness resource guidance, while retaining medical noindex and existing age protections. Compare complete daily Search Console data and traffic-source aggregates against the Dec 5–7 baseline; do not compare partial days against complete days. Manual actions, security issues, live user behavior and provider earnings still require direct dashboard verification. No traffic fabrication or ranking manipulation.

### Index coverage cleanup (2026-12-11)
Search Console confirmed clean Figure drawing URL indexed, plus-encoded alternate properly canonicalized, directory indexed, recent-sort and Other excluded by noindex, and browse-guide indexed. Normalize pure directory aliases (space encoding, query order, page=1, empty category, zero-padded valid page numbers) by permanent redirect before database lookup. Recognized tracking-only params now retain the clean canonical without blanket noindex, preserving attribution. Search, alternative sort, feedback, JSON, invalid parameters and Other remain excluded intentionally; medical education remains noindex. Keep valid pagination self-canonical. Do not remove exclusions wholesale. Search Console coverage samples are not the entire report; review affected examples and validate only unintentional exclusions after deployment.

### Cloudflare analytics CSP fix (2026-12-11)
Owner's mobile PageSpeed Insights report at 11:44 CST showed 100 performance/accessibility/SEO, 92 best practices, and an explicit CSP block of the versioned Cloudflare Web Analytics script at /beacon.min.js/vce701823e78c4301a35b7e07294d87301792088814092. Permit both exact /beacon.min.js and the /beacon.min.js/ path prefix, not the entire origin. No new arbitrary ad script permission, inline JavaScript or frame permission. Cloudflare edge analytics and Google Search Console are independent of this browser beacon. Verify actual beacon load and telemetry after deployment; do not infer traffic recovery from measurement changes. PageSpeed initial navigation does not validate the full post-acknowledgment advertising experience.

### Branded search recovery (2026-12-11)
Query-by-page Search Console comparisons for Dec 5–7 vs Dec 8–10 show the directory's primary branded query impressions collapsed despite similar conditional average position. Possible loss of secondary results/sitelinks; not a verified cause. Reinforce real navigation between home, directory, related collections and guide, add practical main-directory guidance, keep existing canonical URLs/titles and adult labeling unchanged. Do not claim to control sitelinks. Search Console aggregations differ by dimension; do not add page-level click totals to property-level totals. Compare full days and use Google Search Central traffic-drop and sitelink guidance. Verify manual actions and security issues separately. No additional ad changes.

### Topic cluster pilot (2026-12-11)
Preserve the existing canonical category URLs. Add three substantive resource pages with breadcrumb markup and parent/sibling navigation: /yoga/beginner-practice, /yoga/morning-mobility, /film/classic-cinema-scenes. Sources are original publisher pages or YouTube uploads from Yoga With Adriene and the Library of Congress, checked by public source descriptions. Film guide points to official archives, not a falsely advertised YouTube collection. No fabricated metadata, claims of low keyword competition, or automatic age-restriction bypass. No direct ad SDKs on topic guides. Sitemap lastmod marks initial publication date; verify deployment and source availability before reporting indexing. Further proposed collections need enough individually reviewed, appropriate material and demonstrated search demand before publication.

### CSV review and resource discovery (2026-12-11)
Owner supplied 487 unique video IDs with title/author/source labels. These are discovery leads, not independently verified content classifications or guaranteed playable videos. Two publisher-described entries corroborated by public YouTube search records were added to the static catalog with real creator and upload-year metadata: Inside The Music documentary QR26ZzodW68 and EvenfloMexico manufacturer tutorial yTsEBxvUHg0. No claim of full playback review or duration verification. Remaining entries were not bulk published. Add links from home and the existing guide directly to the three substantive resource pages to improve discovery. No ad changes, no fabricated ranking claims.


## Owner bulk metadata review
Open /admin/import to preview JSON arrays in the browser. Configure a private token with `npx wrangler secret put IMPORT_REVIEW_TOKEN` before staging. Each row must be individually reviewed as non-explicit and appropriate; the endpoint also validates IDs, URLs, titles and conservative metadata screening. It rejects questionable/unreviewed entries, deduplicates against the existing catalog and private queue, and never publishes or credits contest entries. The queue is capped at 2000 records, requests at 1 MiB / 1000 rows. Do not commit input files or secrets. Existing public catalog and ad settings are unchanged.