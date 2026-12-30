# Setup (Safari only)

## 1. Upload
In your GitHub repository: **Add file → Upload files → project-v2.zip → Commit**. First update `.github/workflows/unzip.yml` using `unzip.yml.txt` so it accepts versioned names.

## 2. Database
Supabase → **SQL Editor**. Run `supabase/02_update.sql` once. (New Supabase project: run `schema.sql` first.)

## 3. Hostinger
In hPanel → **Emails**, create or choose a mailbox and note its full address and password. Confirm the domain's email DNS records (MX, SPF, DKIM) show as active, and add DMARC.

## 4. Vercel environment variables (then Redeploy)

    NEXT_PUBLIC_SUPABASE_URL
    NEXT_PUBLIC_SUPABASE_ANON_KEY
    HOSTINGER_SMTP_HOST=smtp.hostinger.com
    HOSTINGER_SMTP_PORT=465
    HOSTINGER_SMTP_USER=you@yourdomain.com
    HOSTINGER_SMTP_PASSWORD=mailbox password
    HOSTINGER_FROM_EMAIL=you@yourdomain.com
    HOSTINGER_FROM_NAME=Your Site Name
    EMAIL_TEST_KEY=a long random phrase
    SEND_EMAIL_HOOK_SECRET=from step 5

For STARTTLS, set the port to 587.

## 5. Supabase email hook
**Authentication → Hooks → Send Email hook → HTTPS**. URL: `https://YOUR-DOMAIN/api/send-email`. Generate the secret, copy the whole value into `SEND_EMAIL_HOOK_SECRET`, redeploy, then enable the hook.

The hook sends Supabase's codes through your Hostinger mailbox, so the email has your branding and a plain-text version. Set **OTP expiry to 600 seconds** in the Email provider settings.

## 6. Edit your content
Supabase → **Table Editor**: `site_settings` (name, logo_url, hero image, text, statistics), `reviews` (tick `published`), `contact_messages` (read messages). Use an HTTPS logo link (PNG, not SVG). Changes appear within about a minute. Set `stats_are_sample` to false only when the figures are real.

## 7. Test
- Open `/api/email-test?key=YOUR_EMAIL_TEST_KEY`: check sender, logo and phone layout.
- Register with another email address.
- Tap Resend and check the new code works.
- Wait over 10 minutes and check an old code is rejected.
- Close Safari and return: your progress should still be there.

## Version 3: admin portal
1. Upload `project-v3.zip` and wait for the green tick in **Actions**.
2. Run `supabase/03_admin.sql` in the SQL Editor (after `schema.sql` and `02_update.sql`, each once).
3. In Vercel add `ADMIN_EMAIL` (your admin address) and `SUPABASE_SERVICE_ROLE_KEY` (secret; never prefix it with NEXT_PUBLIC_). Redeploy.
4. In Supabase keep **Confirm email** turned ON.
5. Open `https://YOUR-DOMAIN/admin` and sign in with the admin address.
