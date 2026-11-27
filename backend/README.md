# Backend — SkillIntel

This folder contains the backend for the SkillIntel virtual internship platform.

## Running locally

- Copy `.env.example` → `.env` and update values (especially `MONGO_URI`, `JWT_SECRET`).
- Install dependencies and start the server in `backend`:

```powershell
npm install
npm run dev
```

The server serves the frontend from `../frontend/public` for convenience.

## SMTP / Email

To send real emails instead of simulated logs, add the following variables to your `.env`:

- `SMTP_HOST` — SMTP server host (e.g. `smtp.sendgrid.net` or `smtp.gmail.com`)
- `SMTP_PORT` — SMTP port (usually `587`)
- `SMTP_USER` — SMTP username (for SendGrid use `apikey`)
- `SMTP_PASS` — SMTP password or API key
- `MAIL_FROM` — Optional; email address used in the `From:` header

Example (SendGrid):

```
SMTP_HOST=smtp.sendgrid.net
SMTP_PORT=587
SMTP_USER=apikey
SMTP_PASS=your_sendgrid_api_key
MAIL_FROM=no-reply@yourdomain.com
```

After configuring, restart the server. The backend will verify the SMTP connection at startup and log whether email sending is enabled.

If SMTP is not configured or verification fails, the server logs email contents to the console for development.
