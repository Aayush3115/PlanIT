import { betterAuth } from 'better-auth';
import { emailOTP } from 'better-auth/plugins';
import { drizzleAdapter } from '@better-auth/drizzle-adapter';
import { getDb } from '@/lib/db';
import { authSchema } from '@/lib/db/schema';

export const auth = betterAuth({
  database: drizzleAdapter(getDb(), {
    provider: 'pg',
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: false,
    requireEmailVerification: true,
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
  },
  plugins: [emailOTP({
    overrideDefaultEmailVerification: true,
    otpLength: 6,
    expiresIn: 10 * 60,
    allowedAttempts: 5,
    sendVerificationOTP: async ({ email, otp, type }) => {
      const apiKey = process.env.RESEND_API_KEY;
      if (!apiKey) throw new Error('RESEND_API_KEY is required to send verification codes.');
      const from = process.env.EMAIL_FROM || 'PlanIT <onboarding@resend.dev>';
      const isPasswordReset = type === 'forget-password';
      const subject = isPasswordReset ? 'Your PlanIT password reset code' : 'Your PlanIT verification code';
      const purpose = isPasswordReset ? 'reset your PlanIT password' : 'verify your email and finish creating your PlanIT account';
      const response = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from,
          to: [email],
          subject,
          text: `Your PlanIT code to ${purpose} is ${otp}. It expires in 10 minutes.`,
          html: `<div style="font-family:Arial,sans-serif;color:#26351e"><h1>Your PlanIT code</h1><p>Enter this code to ${purpose}:</p><p style="font-size:30px;font-weight:700;letter-spacing:8px">${otp}</p><p>This code expires in 10 minutes.</p></div>`,
        }),
      });
      if (!response.ok) throw new Error('PlanIT could not send the verification email.');
    },
  })],
  ...(process.env.BETTER_AUTH_SECRET
    ? { secret: process.env.BETTER_AUTH_SECRET }
    : {}),
  ...(process.env.BETTER_AUTH_URL
    ? { baseURL: process.env.BETTER_AUTH_URL }
    : {}),
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
});
