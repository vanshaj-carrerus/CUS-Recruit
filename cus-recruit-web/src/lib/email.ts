import nodemailer from "nodemailer";

import { PERMISSION_GROUPS, type Permission } from "@/lib/permissions";
import type { VerificationPurpose } from "@/models/verificationCode";

interface SendInviteEmailInput {
  to: string;
  companyName: string;
  inviteUrl: string;
  adminName: string;
}

interface SendEmployeeInviteEmailInput {
  to: string;
  companyName: string;
  employeeName: string;
  invitedBy: string;
  inviteUrl: string;
  permissions: Permission[];
}

interface SendVerificationCodeEmailInput {
  to: string;
  name?: string;
  code: string;
  purpose?: VerificationPurpose;
}

function getTransport() {
  const emailUser = process.env.EMAIL_USER;
  const emailPass = process.env.EMAIL_PASS;

  if (emailUser && emailPass) {
    return nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: emailUser,
        pass: emailPass,
      },
    });
  }

  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT ?? 587);
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (host && user && pass) {
    return nodemailer.createTransport({
      host,
      port,
      secure: port === 465,
      auth: { user, pass },
    });
  }

  return null;
}

function getFromAddress() {
  return (
    process.env.EMAIL_FROM ??
    process.env.SMTP_FROM ??
    (process.env.EMAIL_USER
      ? `CUS Recruit <${process.env.EMAIL_USER}>`
      : "CUS Recruit <noreply@cusrecruit.com>")
  );
}

function verificationSubject(purpose: VerificationPurpose = "verification") {
  if (purpose === "login") {
    return "Login Verification Code";
  }

  return "Signup Verification Code";
}

function buildVerificationCodeHtml(input: SendVerificationCodeEmailInput) {
  const greeting = input.name ? input.name : "User";
  const headline =
    input.purpose === "login" ? "Login Code" : "Verification Code";

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Verification Email</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      background-color: #f4f4f4;
      color: #333333;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      max-width: 600px;
      margin: 0 auto;
    }
    .container {
      background-color: #ffffff;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
      margin: 20px auto;
    }
    .header {
      background-color: #4f46e5;
      color: #ffffff;
      padding: 20px;
      text-align: center;
      border-top-left-radius: 8px;
      border-top-right-radius: 8px;
    }
    .content {
      padding: 30px;
      text-align: center;
    }
    .verification-code {
      font-size: 24px;
      font-weight: bold;
      color: #4f46e5;
      margin: 20px 0;
      padding: 10px;
      background-color: #eef2ff;
      border-radius: 4px;
      display: inline-block;
      letter-spacing: 0.2em;
    }
    .footer {
      padding: 20px;
      text-align: center;
      font-size: 12px;
      color: #666666;
      background-color: #f4f4f4;
      border-bottom-left-radius: 8px;
      border-bottom-right-radius: 8px;
    }
    p {
      margin: 0 0 15px 0;
      line-height: 1.5;
    }
    @media only screen and (max-width: 600px) {
      .container {
        margin: 10px;
      }
      .content {
        padding: 20px;
      }
      .verification-code {
        font-size: 20px;
      }
    }
  </style>
</head>
<body>
  <table role="presentation" class="container">
    <tr>
      <td class="header">
        <h1>${headline}</h1>
      </td>
    </tr>
    <tr>
      <td class="content">
        <p>Hello ${greeting},</p>
        <p>Your unique verification code is:</p>
        <div class="verification-code">${input.code}</div>
        <p>It expires in 10 minutes.</p>
      </td>
    </tr>
    <tr>
      <td class="footer">
        <p>This is an automated message. Please do not reply directly to this email.</p>
        <p>&copy; ${new Date().getFullYear()} CUS Recruit. All rights reserved.</p>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function permissionLabels(permissions: Permission[]) {
  const labels = PERMISSION_GROUPS.filter((group) =>
    permissions.includes(group.permission),
  ).map((group) => group.label);

  return labels.length > 0 ? labels.join(", ") : "Limited access";
}

function buildInviteHtml(input: SendInviteEmailInput) {
  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f8fb;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px -12px rgba(15,23,42,0.15);">
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:32px 28px;">
              <p style="margin:0;color:rgba(255,255,255,0.85);font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">CUS Recruit</p>
              <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;font-weight:600;">You're invited</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 16px;color:#0f172a;font-size:15px;line-height:1.6;">
                Hi ${input.adminName},
              </p>
              <p style="margin:0 0 24px;color:#475569;font-size:15px;line-height:1.6;">
                You've been invited to manage hiring for <strong style="color:#0f172a;">${input.companyName}</strong> on CUS Recruit. Set your password to activate your account and start building your team.
              </p>
              <a href="${input.inviteUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 28px;border-radius:10px;">
                Accept invitation
              </a>
              <p style="margin:24px 0 0;color:#94a3b8;font-size:13px;line-height:1.5;">
                This link expires in 7 days. If you didn't expect this email, you can safely ignore it.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildEmployeeInviteHtml(input: SendEmployeeInviteEmailInput) {
  const accessSummary = permissionLabels(input.permissions);

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f8fb;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:520px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px -12px rgba(15,23,42,0.15);">
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:32px 28px;">
              <p style="margin:0;color:rgba(255,255,255,0.85);font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">CUS Recruit</p>
              <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;font-weight:600;">Join your team</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;">
              <p style="margin:0 0 16px;color:#0f172a;font-size:15px;line-height:1.6;">
                Hi ${input.employeeName},
              </p>
              <p style="margin:0 0 16px;color:#475569;font-size:15px;line-height:1.6;">
                ${input.invitedBy} invited you to join <strong style="color:#0f172a;">${input.companyName}</strong> on CUS Recruit.
              </p>
              <p style="margin:0 0 24px;color:#475569;font-size:14px;line-height:1.6;">
                Your access includes: <strong>${accessSummary}</strong>
              </p>
              <a href="${input.inviteUrl}" style="display:inline-block;background:#4f46e5;color:#ffffff;text-decoration:none;font-size:14px;font-weight:600;padding:14px 28px;border-radius:10px;">
                Set up your account
              </a>
              <p style="margin:24px 0 0;color:#94a3b8;font-size:13px;line-height:1.5;">
                This link expires in 7 days.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

async function deliverEmail(input: {
  to: string;
  subject: string;
  html: string;
  text: string;
  previewLabel: string;
  previewUrl?: string;
  previewCode?: string;
  attachments?: Array<{
    filename: string;
    content?: string | Buffer;
    path?: string;
    contentType?: string;
  }>;
}) {
  const transport = getTransport();

  if (!transport) {
    console.log(`\n--- ${input.previewLabel} (email not configured) ---`);
    console.log(`To: ${input.to}`);
    if (input.previewUrl) {
      console.log(`URL: ${input.previewUrl}`);
    }
    if (input.previewCode) {
      console.log(`Code: ${input.previewCode}`);
    }
    if (input.attachments?.length) {
      console.log(
        `Attachments: ${input.attachments.map((item) => item.filename).join(", ")}`,
      );
    }
    console.log("---\n");
    return { sent: false, previewUrl: input.previewUrl, previewCode: input.previewCode };
  }

  if (!process.env.EMAIL_USER && !process.env.SMTP_USER) {
    throw new Error("Missing EMAIL_USER or SMTP_USER environment variables");
  }

  await transport.sendMail({
    from: getFromAddress(),
    to: input.to,
    subject: input.subject,
    html: input.html,
    text: input.text,
    attachments: input.attachments,
  });

  return { sent: true };
}

export async function sendVerificationCodeEmail(input: SendVerificationCodeEmailInput) {
  const purpose = input.purpose ?? "verification";

  return deliverEmail({
    to: input.to,
    subject: verificationSubject(purpose),
    html: buildVerificationCodeHtml({ ...input, purpose }),
    text: `Hello ${input.name ?? "User"},\n\nYour verification code is: ${input.code}\n\nIt expires in 10 minutes.`,
    previewLabel: "VERIFICATION CODE EMAIL",
    previewCode: input.code,
  });
}

export async function sendInviteEmail(input: SendInviteEmailInput) {
  return deliverEmail({
    to: input.to,
    subject: `You're invited to ${input.companyName} on CUS Recruit`,
    html: buildInviteHtml(input),
    text: `Hi ${input.adminName},\n\nYou've been invited to manage ${input.companyName} on CUS Recruit.\n\nAccept your invitation: ${input.inviteUrl}\n\nThis link expires in 7 days.`,
    previewLabel: "COMPANY INVITE EMAIL",
    previewUrl: input.inviteUrl,
  });
}

export async function sendEmployeeInviteEmail(input: SendEmployeeInviteEmailInput) {
  const accessSummary = permissionLabels(input.permissions);

  return deliverEmail({
    to: input.to,
    subject: `You're invited to join ${input.companyName} on CUS Recruit`,
    html: buildEmployeeInviteHtml(input),
    text: `Hi ${input.employeeName},\n\n${input.invitedBy} invited you to join ${input.companyName} on CUS Recruit.\n\nYour access: ${accessSummary}\n\nSet up your account: ${input.inviteUrl}`,
    previewLabel: "EMPLOYEE INVITE EMAIL",
    previewUrl: input.inviteUrl,
  });
}

interface SendCandidateEmailInput {
  to: string;
  subject: string;
  body: string;
  companyName: string;
  candidateName: string;
  attachments?: Array<{
    filename: string;
    content?: string | Buffer;
    path?: string;
    contentType?: string;
  }>;
}

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildCandidateEmailHtml(input: SendCandidateEmailInput) {
  const bodyHtml = escapeHtml(input.body).replaceAll("\n", "<br>");

  return `
<!DOCTYPE html>
<html>
<head><meta charset="utf-8"></head>
<body style="margin:0;padding:0;background:#f7f8fb;font-family:Arial,Helvetica,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 16px;">
    <tr>
      <td align="center">
        <table width="100%" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 8px 30px -12px rgba(15,23,42,0.15);">
          <tr>
            <td style="background:linear-gradient(135deg,#4f46e5,#6366f1);padding:28px;">
              <p style="margin:0;color:rgba(255,255,255,0.85);font-size:12px;letter-spacing:0.15em;text-transform:uppercase;">${escapeHtml(input.companyName)}</p>
              <h1 style="margin:8px 0 0;color:#ffffff;font-size:20px;font-weight:600;">Hiring update</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:28px;color:#334155;font-size:15px;line-height:1.65;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="padding:0 28px 24px;color:#94a3b8;font-size:12px;line-height:1.5;">
              Sent via CUS Recruit on behalf of ${escapeHtml(input.companyName)}.
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export async function sendCandidateEmail(input: SendCandidateEmailInput) {
  return deliverEmail({
    to: input.to,
    subject: input.subject,
    html: buildCandidateEmailHtml(input),
    text: input.body,
    previewLabel: `CANDIDATE EMAIL (${input.candidateName})`,
    attachments: input.attachments,
  });
}
