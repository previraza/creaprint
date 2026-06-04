import React from "react";
import { NextRequest, NextResponse } from "next/server";
import { sendEmail } from "@/lib/email";
import VerifyEmail from "@/emails/verify-email";
import ResetPassword from "@/emails/reset-password";
import Welcome from "@/emails/welcome";
import InviteOrganization from "@/emails/invite-organization";

export async function POST(request: NextRequest) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Test endpoint disabled in production" },
      { status: 403 }
    );
  }

  try {
    const body = await request.json();
    const { email, type = "welcome" } = body;

    if (!email) {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    let react: React.ReactElement;
    let subject: string;

    switch (type) {
      case "verify":
        react = <VerifyEmail url="https://example.com/verify?token=test" />;
        subject = "Vérifiez votre email";
        break;
      case "reset":
        react = <ResetPassword url="https://example.com/reset?token=test" />;
        subject = "Réinitialiser votre mot de passe";
        break;
      case "invite":
        react = (
          <InviteOrganization
            url="https://example.com/invite?token=test"
            organizationName="Test Organization"
            inviterName="Test User"
          />
        );
        subject = "Invitation à rejoindre Test Organization";
        break;
      case "welcome":
      default:
        react = <Welcome name="Test User" />;
        subject = "Bienvenue sur Creaprint!";
    }

    const result = await sendEmail({
      to: email,
      subject,
      react,
    });

    return NextResponse.json(result);
  } catch (error) {
    console.error("Test email error:", error);
    return NextResponse.json(
      { error: "Failed to send test email" },
      { status: 500 }
    );
  }
}
