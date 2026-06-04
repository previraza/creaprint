import { betterAuth } from "better-auth";
import { organization, admin } from "better-auth/plugins";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db";
import { sendEmail } from "@/lib/email";
import VerifyEmail from "@/emails/verify-email";
import ResetPassword from "@/emails/reset-password";
import InviteOrganization from "@/emails/invite-organization";
import * as schema from "@/db/schema-better-auth";

const socialProviders: any = {};

if (process.env.GOOGLE_CLIENT_ID) {
  socialProviders.google = {
    clientId: process.env.GOOGLE_CLIENT_ID,
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
  };
}

if (process.env.GITHUB_CLIENT_ID) {
  socialProviders.github = {
    clientId: process.env.GITHUB_CLIENT_ID,
    clientSecret: process.env.GITHUB_CLIENT_SECRET,
  };
}

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema,
  }),
  baseURL: process.env.BETTER_AUTH_URL!,
  secret: process.env.BETTER_AUTH_SECRET!,
  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url }: any) => {
      await sendEmail({
        to: user.email,
        subject: "Réinitialiser votre mot de passe",
        react: <ResetPassword url={url} />,
      });
    },
    sendVerificationEmail: async ({ user, url }: any) => {
      await sendEmail({
        to: user.email,
        subject: "Vérifiez votre email",
        react: <VerifyEmail url={url} />,
      });
    },
  },
  socialProviders,
  plugins: [
    organization({
      allowUserToCreateOrganization: true,
      sendInvitationEmail: async (data: any) => {
        const email = data.email || data.userEmail;
        const organizationName = data.organizationName || data.teamName || "une organisation";
        const inviterName = data.inviter?.name || "Un utilisateur";
        const url = data.invitationLink || data.invitationUrl || "#";

        await sendEmail({
          to: email,
          subject: `Invitation à rejoindre ${organizationName}`,
          react: <InviteOrganization url={url} organizationName={organizationName} inviterName={inviterName} />,
        });
      },
    }),
    admin(),
  ],
});

export type Session = any;
export type User = any;
