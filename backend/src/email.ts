import nodemailer from "nodemailer";
import { escapeHtml, type ViewingRequestInput } from "./validation";

export interface MailConfig {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  fromName: string;
  recipientEmail: string;
  sendVisitorConfirmation: boolean;
}

export function getMailConfig(): MailConfig | null {
  const host = process.env.SMTP_HOST?.trim();
  const portRaw = process.env.SMTP_PORT?.trim() || "465";
  const secureRaw = process.env.SMTP_SECURE?.trim();
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.replace(/\s+/g, "").trim();
  const fromName = process.env.SMTP_FROM_NAME?.trim() || "The Aurelia Private Gallery";
  const recipientEmail = process.env.CONTACT_RECIPIENT_EMAIL?.trim() || user;
  const sendVisitorConfirmation = process.env.SEND_VISITOR_CONFIRMATION?.trim() !== "false";

  if (!host || !user || !pass || !recipientEmail) {
    return null;
  }

  const port = Number.parseInt(portRaw, 10);
  const resolvedPort = Number.isFinite(port) ? port : 465;
  const secure = secureRaw ? secureRaw === "true" : resolvedPort === 465;

  return {
    host,
    port: resolvedPort,
    secure,
    user,
    pass,
    fromName,
    recipientEmail,
    sendVisitorConfirmation,
  };
}

function buildAdminEmailHtml(input: ViewingRequestInput, referenceId: string): string {
  const safeName = escapeHtml(input.name);
  const safeEmail = escapeHtml(input.email);
  const safePhone = escapeHtml(input.phone);
  const safeDate = escapeHtml(input.preferredDate);
  const safeResidence = escapeHtml(input.residence || "General Gallery Consultation");
  const safeMessage = escapeHtml(input.message).replace(/\n/g, "<br />");

  return `
    <div style="font-family: Georgia, 'Times New Roman', serif; background:#0d0d0b; color:#f4efe6; padding:32px;">
      <div style="max-width:600px; margin:0 auto; border:1px solid #3c3426; background:#151411; padding:32px;">
        <p style="font-family:system-ui,sans-serif; letter-spacing:0.24em; font-size:11px; text-transform:uppercase; color:#c8a46b; margin:0 0 8px;">
          The Aurelia Residences · Private Viewing Request
        </p>
        <h1 style="font-size:26px; font-weight:400; margin:0 0 24px; color:#f8f4ec;">
          New Inquiry from ${safeName}
        </h1>
        <table style="width:100%; border-collapse:collapse; font-family:system-ui,sans-serif; font-size:14px;">
          <tr>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#a99f8d; width:150px;">Reference</td>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#f4efe6;">${referenceId}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#a99f8d;">Residence</td>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#e5c388;">${safeResidence}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#a99f8d;">Preferred Date</td>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#f4efe6;">${safeDate}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#a99f8d;">Email</td>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#f4efe6;">${safeEmail}</td>
          </tr>
          <tr>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#a99f8d;">Phone</td>
            <td style="padding:10px 0; border-bottom:1px solid #2a261f; color:#f4efe6;">${safePhone}</td>
          </tr>
        </table>
        <div style="margin-top:24px; padding:18px; background:#0f0e0c; border-left:2px solid #c8a46b; font-family:system-ui,sans-serif; font-size:14px; line-height:1.6; color:#e7e0d3;">
          ${safeMessage}
        </div>
      </div>
    </div>
  `;
}

function buildVisitorConfirmationHtml(input: ViewingRequestInput, referenceId: string): string {
  const safeName = escapeHtml(input.name);
  const safeDate = escapeHtml(input.preferredDate);
  const safeResidence = escapeHtml(input.residence || "Private Sales Gallery Tour");

  return `
    <div style="font-family: Georgia, 'Times New Roman', serif; background:#f7f4ee; color:#1c1a16; padding:32px;">
      <div style="max-width:600px; margin:0 auto; border:1px solid #dfd6c7; background:#ffffff; padding:36px;">
        <p style="font-family:system-ui,sans-serif; letter-spacing:0.24em; font-size:11px; text-transform:uppercase; color:#9b7742; margin:0 0 10px;">
          The Aurelia · Marina Heights
        </p>
        <h1 style="font-size:28px; font-weight:400; margin:0 0 16px; color:#161411;">
          We have received your viewing request
        </h1>
        <p style="font-family:system-ui,sans-serif; font-size:15px; line-height:1.65; color:#4b453b; margin:0 0 24px;">
          Dear ${safeName}, thank you for your interest in The Aurelia Residences. Our private advisory team has logged your request and will confirm your appointment shortly.
        </p>
        <div style="padding:18px 20px; background:#faf7f1; border:1px solid #e7decb; font-family:system-ui,sans-serif; font-size:14px; color:#2b2721;">
          <p style="margin:0 0 8px;"><strong>Reference:</strong> ${referenceId}</p>
          <p style="margin:0 0 8px;"><strong>Preferred Date:</strong> ${safeDate}</p>
          <p style="margin:0;"><strong>Residence Interest:</strong> ${safeResidence}</p>
        </div>
        <p style="font-family:system-ui,sans-serif; font-size:13px; line-height:1.6; color:#776e61; margin:24px 0 0;">
          The Aurelia Private Sales Gallery · 740 Promenade Way, Marina Heights
        </p>
      </div>
    </div>
  `;
}

export async function sendViewingEmails(input: ViewingRequestInput): Promise<{
  referenceId: string;
  visitorConfirmationSent: boolean;
}> {
  const config = getMailConfig();
  if (!config) {
    throw new Error(
      "SMTP email service is not configured. Please set SMTP_HOST, SMTP_USER, SMTP_PASS, and CONTACT_RECIPIENT_EMAIL."
    );
  }

  const transporter = nodemailer.createTransport({
    host: config.host,
    port: config.port,
    secure: config.secure,
    auth: {
      user: config.user,
      pass: config.pass,
    },
  });

  const referenceId = `AUR-${Date.now().toString(36).toUpperCase()}`;
  const fromAddress = `"${config.fromName}" <${config.user}>`;

  await transporter.sendMail({
    from: fromAddress,
    to: config.recipientEmail,
    replyTo: input.email,
    subject: `[The Aurelia] Viewing Request · ${input.residence || "Private Gallery"} (${input.preferredDate})`,
    text: [
      `Reference: ${referenceId}`,
      `Name: ${input.name}`,
      `Email: ${input.email}`,
      `Phone: ${input.phone}`,
      `Preferred Date: ${input.preferredDate}`,
      `Residence: ${input.residence || "General Gallery Consultation"}`,
      "",
      input.message,
    ].join("\n"),
    html: buildAdminEmailHtml(input, referenceId),
  });

  let visitorConfirmationSent = false;
  if (config.sendVisitorConfirmation) {
    try {
      await transporter.sendMail({
        from: fromAddress,
        to: input.email,
        subject: `Your Private Viewing Request at The Aurelia (${referenceId})`,
        text: `Dear ${input.name},\n\nThank you for requesting a private viewing at The Aurelia Residences.\n\nReference: ${referenceId}\nPreferred Date: ${input.preferredDate}\nResidence Interest: ${input.residence || "Private Sales Gallery Tour"}\n\nOur private advisory team will confirm your appointment shortly.\n\nThe Aurelia Private Sales Gallery`,
        html: buildVisitorConfirmationHtml(input, referenceId),
      });
      visitorConfirmationSent = true;
    } catch (err) {
      console.warn("Visitor confirmation email failed:", err);
    }
  }

  return { referenceId, visitorConfirmationSent };
}
