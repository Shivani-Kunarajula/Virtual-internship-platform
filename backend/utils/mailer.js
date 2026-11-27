const nodemailer = require('nodemailer');

let transporter = null;

if (process.env.SMTP_HOST) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT) || 587,
    secure: false,
    auth: process.env.SMTP_USER
      ? {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        }
      : undefined,
  });
  // Verify SMTP configuration at startup and warn if invalid
  transporter.verify()
    .then(() => {
      console.log('✅ SMTP transporter configured. Emails will be sent.');
      if (!process.env.MAIL_FROM && !process.env.SMTP_USER) {
        console.warn('⚠ MAIL_FROM is not set. Emails will use SMTP_USER as the sender if available.');
      }
    })
    .catch((err) => {
      console.warn('⚠ SMTP configuration verification failed — continuing with best-effort delivery.');
      console.warn(err && err.message ? err.message : err);
    });
} else {
  console.warn('⚠ SMTP not configured. Emails will be simulated.');
}

async function sendMail({ to, subject, text, html }) {
  if (!to) return;

  const recipients = Array.isArray(to) ? to : [to];
  const normalizedRecipients = recipients
    .map((item) => String(item || '').trim())
    .filter(Boolean);

  if (!normalizedRecipients.length) return;

  // If SMTP not configured → simulate email
  if (!transporter) {
    console.log("📩 Simulated Internship Application Email");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log("Message:", text);
    console.log("Email simulation completed.\n");
    return;
  }

  const from = process.env.MAIL_FROM || process.env.SMTP_USER;
  try {
    await transporter.sendMail({
      from,
      to: normalizedRecipients,
      subject,
      text,
      html,
      // allow attachments when provided by caller
      attachments: arguments[0].attachments || undefined,
    });
    console.log('✅ Email sent successfully to:', normalizedRecipients.join(', '));
  } catch (err) {
    console.error('❌ Error sending email to', normalizedRecipients.join(', '), err && err.message ? err.message : err);
    // fallback to simulated log so the application flow continues
    console.log("📩 Simulated Internship Application Email (fallback)");
    console.log("To:", to);
    console.log("Subject:", subject);
    console.log("Message:", text);
    if (arguments[0].attachments) console.log('Attachments:', arguments[0].attachments.map(a=>a.filename));
  }
}

module.exports = {
  sendMail,
};