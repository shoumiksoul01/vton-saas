-- Run once in the Supabase SQL editor. Resets try-on counts on the 1st of each month (00:00 UTC).
create extension if not exists pg_cron;
select cron.schedule('reset-tryon-usage', '0 0 1 * *', 'update public.shops set usage_count = 0');
