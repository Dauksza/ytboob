# Standalone catalog review harvester

This optional Worker is **not deployed or enabled** by the main site's Wrangler configuration. It has no public/admin HTTP endpoint, does not publish videos, and never accesses COUNTER. It collects metadata into a separate D1 review table. Use only authorized channel feeds and comply with YouTube's terms; public accessibility does not itself grant permission for automated collection. The official YouTube push notification interface is another option for new uploads. For historical inventory use the existing official Data API importer.

## Provisioning (only after permission and review)

1. Create a separate D1 database: `npx wrangler d1 create ytboob-catalog-review`.
2. Copy `wrangler.example.jsonc` to a local `wrangler.harvester.jsonc` in this directory; insert the actual database ID.
3. Apply `schema.sql` to the separate database with `npx wrangler d1 execute ytboob-catalog-review --remote --file schema.sql --config wrangler.harvester.jsonc`.
4. Set APPROVED_CHANNEL_IDS to a JSON array of verified, authorized channel IDs. Keep AUTHORIZED_FEED_POLLING false unless automated access is authorized. No seed IDs are invented.
5. Deploy from this directory using `npx wrangler deploy --config wrangler.harvester.jsonc`. The six-hour cron is configured only for this separate Worker. There is no HTTP route.

Each invocation rotates through at most eight channels, uses a hard ceiling of 40 external fetch attempts (redirects disabled), and queues at most 32 candidates. Feed requests, failed requests and metadata checks all count against the ceiling. One D1 batch can contain multiple billable row writes; it is not one row write. Primary-key INSERT OR IGNORE prevents duplicate records even if invocations overlap. The optional knownIds argument excludes an existing catalog snapshot when supplied; the deployed scheduled handler currently deduplicates against the review queue only. Before publishing approved candidates, compare against the current site catalog and community entries. No automatic publication path exists.

An oEmbed response is only a metadata check. Verify age eligibility, actual content, regional availability and embedded playback manually. Refresh or remove stored metadata as required by YouTube policies. To review candidates, query the separate D1 database using Wrangler; approval does not publish to the site. No secrets are needed for an authorized feed, and no credentials should be committed.

## Windows deployment helper

From the repository root, authenticate with `npx wrangler login` and run `powershell -File harvester/deploy.ps1`. The helper targets the existing YTBOOB account from its Cloudflare deployment URL, creates or reuses the separate named database, applies the idempotent schema, verifies the review table, enables logs, and deploys the separate Worker with polling and cron disabled. Rerunning with no switches intentionally disables polling. To activate the cron, run the same script with `-EnableAuthorizedPolling -ApprovedChannelIds` followed by a PowerShell array of actual authorized channel IDs. Do not supply invented IDs. The helper uses Wrangler 4.171.0, matching the previously reported build version. It does not store credentials, alter root config, expose an admin route or auto-publish. Actual remote provisioning requires an authenticated Cloudflare session.
