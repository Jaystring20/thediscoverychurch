

## Set Up Automatic Substack Newsletter Sync

### Current State

- The `sync-substack` edge function exists and works — it fetches the RSS feed, parses items, and inserts new newsletters into the `resources` table.
- It's currently only triggered **manually** from the admin Content Management page.
- There is **no cron job** for automatic syncing — the last synced newsletter is from January 2026 (nearly 2 months stale).
- The Feed page already has a "Newsletters" tab that displays resources with `content_type = 'newsletter'`.

### Plan

**1. Create a cron job to auto-sync Substack every 6 hours**

Use `pg_cron` + `pg_net` (already enabled for reminders) to schedule a call to `sync-substack` every 6 hours. This ensures new Substack posts appear on the platform within hours of publishing.

```sql
SELECT cron.schedule(
  'sync-substack-feed',
  '0 */6 * * *',
  $$
  SELECT net.http_post(
    url := 'https://abehjejayhpilxdukcst.supabase.co/functions/v1/sync-substack',
    headers := '{"Content-Type": "application/json", "Authorization": "Bearer <anon_key>"}'::jsonb,
    body := '{"substackUrl": "https://thediscoverymarylandlagos.substack.com/feed"}'::jsonb
  ) AS request_id;
  $$
);
```

**2. Run a manual sync now to catch up**

Invoke the edge function immediately to pull any newsletters published since the last sync in January.

**3. Add the cron job to the admin Cron Job History widget**

The existing `CronJobHistoryWidget` already queries cron jobs, so the new `sync-substack-feed` job will automatically appear there for monitoring.

### No code changes needed
This is purely a backend scheduling task — the Feed page and admin UI already handle newsletter display and manual sync correctly.

