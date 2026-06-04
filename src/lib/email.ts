import { Resend } from "resend";
import { render } from "@react-email/components";

export interface EmailOptions {
  to: string;
  subject: string;
  react: React.ReactElement;
}

let resend: Resend | null = null;

function getResend(): Resend {
  if (!resend && process.env.RESEND_API_KEY) {
    resend = new Resend(process.env.RESEND_API_KEY);
  }
  if (!resend) {
    throw new Error("RESEND_API_KEY not set");
  }
  return resend;
}

export async function sendEmail(options: EmailOptions) {
  if (!process.env.RESEND_API_KEY) {
    console.warn("RESEND_API_KEY not set, skipping email");
    return { success: false, error: "Email provider not configured" };
  }

  try {
    const client = getResend();
    const html = await render(options.react);

    const result = await client.emails.send({
      from: process.env.EMAIL_FROM || "onboarding@resend.dev",
      to: options.to,
      subject: options.subject,
      html,
    });

    return { success: true, ...result };
  } catch (error) {
    console.error("Email send failed:", error);
    return { success: false, error };
  }
}
