# Daily AI Mastery update (9:00 AM, fully automated)

This repo now includes a scheduled update script:

- Command: `pnpm daily:ai-mastery-update`
- Source: `scripts/dailyAiMasteryUpdate.ts`

## What it does

At runtime it sends a notification with:

- A daily AI mastery checklist.
- A prompt asking for your **single highest-impact next step**.

The notification uses the existing notification pipeline (`notifyOwner`) and therefore requires:

- `FORGE_API_URL`
- `FORGE_API_KEY`

## Time zone

By default, the message date is formatted in `America/New_York`.

You can override with:

- `DAILY_UPDATE_TZ` (example: `America/Los_Angeles`)

## Cron setup (runs every day at 9:00 AM)

1. Open your crontab:

   ```bash
   crontab -e
   ```

2. Add this line (update path/env as needed):

   ```cron
   0 9 * * * cd /workspace/ai_research_hub && DAILY_UPDATE_TZ=America/New_York pnpm daily:ai-mastery-update >> /tmp/daily-ai-mastery.log 2>&1
   ```

3. Save and confirm:

   ```bash
   crontab -l
   ```

## Optional: local dry run

```bash
pnpm daily:ai-mastery-update
```
