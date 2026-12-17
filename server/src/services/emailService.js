'use strict';

/**
 * Branded OTP delivery via SMTP (Brevo transactional SMTP, Gmail App Password, etc.).
 *
 * - In production, real SMTP is required; failures surface as a safe 503.
 * - In development/test with no SMTP configured — or when local SMTP delivery
 *   fails — the code is logged to the console (dev only) and optionally echoed
 *   to the API response so local flows can be tested without a mailbox.
 *   Production never echoes codes.
 */

const nodemailer = require('nodemailer');
const config = require('../config/env');
const logger = require('../config/logger');
const AppError = require('../utils/AppError');

let transporter = null;

function getTransporter() {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.mail.host,
      port: config.mail.port,
      secure: config.mail.secure,
      pool: true,
      maxConnections: 2,
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
      auth: {
        user: config.mail.user,
        pass: config.mail.pass,
      },
    });
  }
  return transporter;
}

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

const COPY = {
  verify_email: {
    subject: 'Your PulseFit verification code',
    heading: 'Verify your email',
    intro: 'Enter this code to finish creating your PulseFit account and unlock your training workspace.',
    eyebrow: 'Account verification',
    actionHint: 'This code verifies the email address on your new PulseFit account.',
  },
  reset_password: {
    subject: 'Your PulseFit password reset code',
    heading: 'Reset your password',
    intro: 'Use this code to choose a new password for your PulseFit account. It only works once.',
    eyebrow: 'Password reset',
    actionHint: 'This code lets you set a new password for your PulseFit account.',
  },
};

/**
 * Build the branded OTP email (HTML + plain text). Pure function — easy to test.
 * The personal sending mailbox never appears in the email body; the visible
 * brand is Team Rylen / PulseFit.
 */
function renderOtpEmail({ name, code, purpose, ttlMinutes = 10 }) {
  const variant = COPY[purpose] || COPY.verify_email;
  const safeName = escapeHtml(name || 'there');
  const safeCode = escapeHtml(code);
  const expiry = `${ttlMinutes} minute${Number(ttlMinutes) === 1 ? '' : 's'}`;
  const digits = String(code).split('');

  const codeCells = digits
    .map(
      (digit) =>
        `<td align="center" valign="middle" style="padding:0 4px;">` +
        `<table role="presentation" cellpadding="0" cellspacing="0" border="0" style="border-collapse:separate;">` +
        `<tr><td align="center" valign="middle" width="46" height="58" ` +
        `style="width:46px;height:58px;background-color:#0b130e;border:1px solid #2b4a24;border-radius:12px;` +
        `font-family:'Courier New',Courier,monospace;font-size:28px;line-height:58px;font-weight:700;color:#c8f751;text-align:center;">` +
        `${escapeHtml(digit)}</td></tr></table></td>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${escapeHtml(variant.subject)}</title>
</head>
<body style="margin:0;padding:0;width:100%;background-color:#050806;background-image:radial-gradient(circle at 12% 0%, #153018 0%, #071009 42%, #050806 100%);-webkit-text-size-adjust:100%;-ms-text-size-adjust:100%;">
  <div style="display:none;font-size:1px;color:#050806;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;mso-hide:all;">Your PulseFit code is ${safeCode}. It expires in ${expiry}.</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#050806;background-image:radial-gradient(circle at 12% 0%, #153018 0%, #071009 42%, #050806 100%);">
    <tr>
      <td align="center" style="padding:36px 14px;">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" border="0" style="width:600px;max-width:600px;border-collapse:separate;">
          <!-- Brand banner: Team Rylen background band -->
          <tr>
            <td style="background-color:#0b1a0f;background-image:linear-gradient(120deg,#102d18 0%,#16351c 45%,#0b1a0f 100%);border:1px solid #223d21;border-bottom:0;border-radius:22px 22px 0 0;padding:26px 34px 22px 34px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="left" valign="middle" style="font-family:Arial,Helvetica,sans-serif;">
                    <div style="font-size:10px;line-height:14px;letter-spacing:3.2px;text-transform:uppercase;color:#8fae86;font-weight:700;">A product by</div>
                    <div style="margin-top:4px;font-family:Arial,Helvetica,sans-serif;font-size:27px;line-height:32px;letter-spacing:1.5px;font-weight:800;color:#eaf6e6;">TEAM <span style="color:#c8f751;">RYLEN</span></div>
                  </td>
                  <td align="right" valign="middle" style="font-family:Arial,Helvetica,sans-serif;">
                    <span style="display:inline-block;padding:8px 14px;border:1px solid #35572d;border-radius:999px;background-color:#0a160d;color:#d9f99d;font-size:12px;line-height:16px;font-weight:700;letter-spacing:1.6px;">PULSEFIT</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="height:4px;line-height:4px;font-size:0;background-color:#c8f751;background-image:linear-gradient(90deg,#c8f751 0%,#5eead4 100%);">&nbsp;</td>
          </tr>
          <!-- Card body -->
          <tr>
            <td style="background-color:#0b110d;border:1px solid #223d21;border-top:0;border-radius:0 0 22px 22px;padding:36px 34px 32px 34px;font-family:Arial,Helvetica,sans-serif;color:#dfe9e1;">
              <div style="font-size:11px;line-height:16px;letter-spacing:2.2px;text-transform:uppercase;color:#c8f751;font-weight:700;">${escapeHtml(variant.eyebrow)}</div>
              <h1 style="margin:10px 0 0 0;font-family:Arial,Helvetica,sans-serif;font-size:30px;line-height:36px;letter-spacing:-0.4px;font-weight:800;color:#f4faf2;">${escapeHtml(variant.heading)}</h1>
              <p style="margin:14px 0 0 0;font-size:15px;line-height:24px;color:#a9b9ad;">Hi ${safeName},</p>
              <p style="margin:8px 0 0 0;font-size:15px;line-height:24px;color:#a9b9ad;">${escapeHtml(variant.intro)}</p>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:28px;background-color:#071009;border:1px solid #1d3520;border-radius:18px;">
                <tr>
                  <td align="center" style="padding:24px 12px 10px 12px;">
                    <div style="font-size:10px;line-height:14px;letter-spacing:2.4px;text-transform:uppercase;color:#7f9a82;font-weight:700;font-family:Arial,Helvetica,sans-serif;">Your one-time code</div>
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center" style="margin:14px auto 0 auto;border-collapse:separate;">
                      <tr>${codeCells}</tr>
                    </table>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="padding:4px 22px 22px 22px;font-family:Arial,Helvetica,sans-serif;font-size:12px;line-height:18px;color:#839587;">
                    Enter it in PulseFit before <strong style="color:#d7e4d9;">${expiry}</strong> from now. ${escapeHtml(variant.actionHint)}
                  </td>
                </tr>
              </table>

              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="margin-top:22px;background-color:#0f1a12;border-left:3px solid #c8f751;border-radius:10px;">
                <tr>
                  <td style="padding:13px 16px;font-family:Arial,Helvetica,sans-serif;font-size:13px;line-height:20px;color:#a9b9ad;">
                    If you didn’t request this, you can safely ignore this email — no changes will be made to your account. Never share this code with anyone.
                  </td>
                </tr>
              </table>

              <p style="margin:26px 0 0 0;font-size:13px;line-height:21px;color:#86978a;">
                Stay strong,<br />
                <strong style="color:#e8f3e6;">Team Rylen</strong> · PulseFit
              </p>
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td align="center" style="padding:22px 16px 6px 16px;font-family:Arial,Helvetica,sans-serif;font-size:11px;line-height:18px;color:#657568;">
              PulseFit — A product by Team Rylen · Train smarter. Live stronger.<br />
              Questions? Message Team Rylen on WhatsApp at +92 317 0236726.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;

  const text = [
    'PULSEFIT — A PRODUCT BY TEAM RYLEN',
    '',
    `${variant.heading}`,
    '',
    `Hi ${name || 'there'},`,
    '',
    variant.intro,
    '',
    `Your one-time code: ${code}`,
    `It expires in ${expiry}. ${variant.actionHint}`,
    '',
    "If you didn't request this, you can safely ignore this email. Never share this code with anyone.",
    '',
    'Stay strong,',
    'Team Rylen · PulseFit',
    '',
    'PulseFit — A product by Team Rylen · WhatsApp +92 317 0236726',
  ].join('\n');

  return { subject: variant.subject, html, text };
}

/**
 * Send via Brevo's transactional email HTTPS API. Preferred in production on
 * hosts that block outbound SMTP ports (Railway Free/Trial/Hobby plans).
 */
async function sendViaBrevoApi({ to, name, content, purpose }) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': config.mail.brevoApiKey,
        'content-type': 'application/json',
        accept: 'application/json',
      },
      body: JSON.stringify({
        sender: { name: config.mail.fromName, email: config.mail.fromEmail },
        to: [{ email: to, name: name || undefined }],
        subject: content.subject,
        htmlContent: content.html,
        textContent: content.text,
        headers: {
          'X-PulseFit-Purpose': purpose,
          'X-Auto-Response-Suppress': 'OOF',
        },
        replyTo: { name: config.mail.fromName, email: config.mail.fromEmail },
      }),
      signal: controller.signal,
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const err = new Error(data.message || `Brevo API responded with HTTP ${response.status}`);
      err.code = `BREVO_HTTP_${response.status}`;
      throw err;
    }
    return { messageId: data.messageId || `brevo-${Date.now()}` };
  } catch (err) {
    if (err.name === 'AbortError') {
      const timeoutErr = new Error('Brevo API request timed out');
      timeoutErr.code = 'ETIMEDOUT';
      throw timeoutErr;
    }
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Send an OTP email.
 * @returns {Promise<{ delivered: boolean, messageId?: string, devCode?: string }>}
 */
async function sendOtpEmail({ to, name, code, purpose, ttlMinutes }) {
  const content = renderOtpEmail({ name, code, purpose, ttlMinutes });
  const fromHeader = `"${config.mail.fromName.replace(/"/g, '')}" <${config.mail.fromEmail}>`;
  const useBrevoApi = config.mail.brevoApiConfigured;

  // Real delivery: Brevo HTTPS API when configured, otherwise SMTP.
  if (useBrevoApi || config.mail.configured) {
    try {
      let info;
      if (useBrevoApi) {
        info = await sendViaBrevoApi({ to, name, content, purpose });
      } else {
        info = await getTransporter().sendMail({
          from: fromHeader,
          to,
          subject: content.subject,
          html: content.html,
          text: content.text,
          headers: {
            'X-PulseFit-Purpose': purpose,
            'X-Auto-Response-Suppress': 'OOF',
          },
        });
      }
      return { delivered: true, messageId: info.messageId };
    } catch (err) {
      logger.error('OTP email delivery failed', {
        transport: useBrevoApi ? 'brevo-api' : 'smtp',
        purpose,
        code: err.code || undefined,
        message: err.message,
      });

      // Local development must stay testable even with bad/unverified email
      // credentials: fall back to the console + devCode. Production always
      // fails safely with a 503 and never exposes the code.
      if (!config.isProd) {
        if (!config.isTest) {
          logger.warn(
            `[mail:dev] Email delivery failed for ${purpose} OTP (${to}) - using local dev code instead. Check BREVO_API_KEY or SMTP login/key and verified sender.`
          );
          logger.info(`[mail:dev] ${purpose} OTP for ${to}: ${code} (not actually sent)`);
        }
        return { delivered: false, devCode: config.otp.exposeDevCode ? code : undefined };
      }

      throw new AppError(
        "We couldn't send the verification email right now. Please try again in a moment.",
        503,
        undefined,
        { code: 'MAIL_SEND_FAILED' }
      );
    }
  }

  // Production must never pretend an email was sent.
  if (config.isProd) {
    logger.error('OTP email requested in production but no email transport is configured');
    throw new AppError(
      "We couldn't send the verification email right now. Please try again in a moment.",
      503,
      undefined,
      { code: 'MAIL_NOT_CONFIGURED' }
    );
  }

  // Development without an email transport: log to the server console only.
  if (!config.isTest) {
    logger.info(`[mail:dev] ${purpose} OTP for ${to}: ${code} (no email transport configured - not actually sent)`);
  }
  return {
    delivered: false,
    devCode: config.otp.exposeDevCode ? code : undefined,
  };
}

module.exports = { renderOtpEmail, sendOtpEmail };
