# Push notifications and Android app implementation

This feature is being developed on `feat/reader-push-and-app`. The production `main` branch and the live Supabase database are not changed by this branch.

## What is already present in the platform

- The site already has a Web Push subscription flow using `community-push/sw.js`.
- Browser subscriptions are stored per account in `public.user_push_subscriptions` (RLS enabled).
- The active `send-community-push` Edge Function validates the caller's Supabase session and admin permission before sending a targeted push.
- The Android shell is a Capacitor app configured to load the live site URL. Web interface changes therefore appear in the installed app without rebuilding the APK.

## Changes in this branch

- A first-visit consent dialog explains request updates and offers explicit **تفعيل الإشعارات** / **ليس الآن** actions. The browser permission prompt is still triggered only after the user taps enable.
- The Apps Script request-review handler sends the push from the server after the Google Sheet row has been saved. The browser no longer sends a second copy, so the admin tab does not need to remain open for push delivery.
- Published request notifications target the actual HTTPS publication URL and include a **مشاهدة المنشور** notification action where the platform supports notification actions.
- The Edge Function source is now tracked in this repository for review and deployment.

## Required activation steps before production use

1. Deploy the updated `supabase/functions/send-community-push/index.ts` to project `xkraqrjkimkdawlazjyl` after testing. Preserve the current function's authentication behavior and `verify_jwt = false`; the function verifies the Supabase user token and checks admin access itself.
2. Confirm the existing Edge Function secrets `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY`, and `VAPID_SUBJECT` are configured. Never put the private VAPID key or Supabase secret key in the website or GitHub source.
3. Copy the updated `apps-script/Code.gs` into the existing Google Apps Script project and deploy a **New version** on the existing Web App deployment. Keep the same spreadsheet and existing columns. GitHub commits do not update Apps Script automatically.
4. Test with a dedicated test account that has a Web Push subscription. Verify that only that account receives the status notification and that the published action opens the saved publication URL.

## Scheduled motivational messages

The branch also includes `supabase/functions/send-reader-motivation/index.ts` and `apps-script/Motivation.gs`.

1. Deploy `send-reader-motivation` with `verify_jwt = false`; it authenticates its server-to-server request with the `MOTIVATION_CRON_SECRET` header instead of a user JWT.
2. Add a strong random value as the Supabase Edge Function secret `MOTIVATION_CRON_SECRET`.
3. In the existing bound Apps Script project, add the contents of `apps-script/Motivation.gs` as a new script file.
4. In Apps Script **Project Settings → Script properties**, set `DAA_MOTIVATION_SECRET` to the exact same value.
5. Set the Apps Script project timezone to `Africa/Cairo`, then run `daaInstallMotivationTrigger` once and approve the trigger permission.

The daily trigger reads the existing request sheet. If a reader has even one request whose current status is not `تم النشر`, that reader is excluded from the motivation run. The Edge Function sends only to opted-in Web Push subscriptions and records successful motivation sends in the existing `platform_member_events` table, applying a 14-day cooldown. No new production table is required.

## Android push limitation

The Capacitor project currently loads the website remotely, which gives it automatic website updates. A normal Android WebView does not reliably provide the browser Web Push API used by the site. Reliable notifications inside the installed APK need either:

- a Trusted Web Activity (TWA) build backed by Chrome's installed-PWA push support, with Digital Asset Links and a persistent signing key; or
- native Firebase Cloud Messaging (FCM) integration, including the Firebase Android app configuration and a protected release signing setup.

The APK build workflow currently creates a debug APK shell; it must not be described as having native background push until one of those paths is configured and tested on a physical Android device.

## Scheduled motivational notifications

The current request records live in Google Sheets, not in Supabase. Before scheduling motivational reminders, the system must synchronize each request's current status into a private Supabase state table or query the sheet from a scheduled backend. This is necessary to suppress reminders for readers with active, rejected, or revision-required requests. No production database schema has been changed in this branch.

## Safety and rollout

- No existing request rows, user accounts, subscriptions, or production database tables were changed.
- Test and review this branch first. Merge/deploy only after the Web Push and Android tests pass.


## New-request alert for the platform owner

When a request is appended successfully to the existing Google Sheet, Apps Script calls the `send-community-push` Edge Function using a dedicated server secret. The function ignores any recipient supplied by the caller and sends only to the configured owner account's existing Web Push subscriptions.

Activation:
1. In Supabase Edge Function secrets, set `DAA_NEW_REQUEST_SECRET` to a long random value and `DAA_ADMIN_USER_ID` to the owner's Supabase Auth user UUID (the same account that enabled notifications on the site).
2. In the bound Apps Script project, open Project Settings → Script properties and set `DAA_NEW_REQUEST_SECRET` to the exact same random value. Do not put this secret in the source code.
3. Set `DAA_ADMIN_USER_ID` in Apps Script Script properties to the same owner UUID.
4. Sign in to the site using that owner account and enable notifications on the device/browser that should receive new-request alerts.
5. Submit one test request. Confirm the sheet row is created and the owner device receives a notification opening the admin page.

The alert is best-effort: a push delivery failure does not roll back or reject the saved request.
