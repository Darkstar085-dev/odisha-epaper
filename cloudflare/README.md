# Cloudflare scheduler

This Worker triggers the existing `epaper.yml` GitHub Actions workflow every day at **09:17 Asia/Kolkata**. Scraping, PDF processing, Telegram uploads, duplicate checks, and delivery-state commits remain in GitHub Actions unchanged.

## One-time setup

1. Create a GitHub fine-grained personal access token for **only** `Darkstar085-dev/odisha-epaper`, with **Actions: Read and write** permission. Keep the token private.
2. From the repository root, run:

   ```sh
   npx wrangler login
   npx wrangler secret put GITHUB_TOKEN
   npx wrangler deploy
   ```

   Paste the GitHub token when Wrangler prompts for the secret. The cron trigger is configured in `wrangler.toml`.
3. In Cloudflare, confirm the Worker has the `47 3 * * *` cron trigger. Check its logs after the next scheduled run and confirm a matching run appears in GitHub Actions.

## Cut over from the GitHub cron

Keep the existing GitHub Actions schedule enabled until the Cloudflare Worker has successfully triggered a scheduled run. Then remove only the `schedule` block from `.github/workflows/epaper.yml`; keep `workflow_dispatch`, concurrency, and every scraper/delivery step. This avoids a gap in daily publishing while Cloudflare is being configured.

The Worker does not retry an ambiguous dispatch failure, to avoid creating duplicate workflow runs. The existing GitHub Actions concurrency setting and delivery-state/hash checks remain the safeguards for overlapping or repeated runs.

## Local check

Run the built-in Node.js tests with:

```sh
node --test cloudflare/worker.test.mjs
```
