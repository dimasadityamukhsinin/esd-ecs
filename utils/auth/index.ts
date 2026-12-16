import bcrypt from "bcryptjs"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { headers } from "next/headers"
import { cache } from "react"
import { db } from "@/db"
import * as schema from "@/db/schema"
import { sendMail } from "@/utils/mail"

/** Mail goes out in the background; a failed send is logged, not thrown. */
const logMailError = (userId: string) => (error: unknown) => {
  process.stderr.write(`Email to user ${userId} failed: ${error}\n`)
}

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  // Sign-up and profile changes go through our server actions, which validate
  // the NIM and major. Their HTTP routes would skip that, so they are closed;
  // server-side auth.api calls are not affected.
  disabledPaths: ["/sign-up/email", "/update-user"],
  emailAndPassword: {
    enabled: true,
    // bcrypt, not Better Auth's default scrypt: the accounts imported from
    // Strapi keep their bcrypt hashes, so students keep their passwords.
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash),
    },
    // Not awaited, so the response time doesn't reveal whether the account
    // exists.
    sendResetPassword: async ({ user, url }) => {
      sendMail(
        user.email,
        "Reset your password",
        `Open this link to choose a new password:\n\n${url}\n\nIf you didn't ask for this, ignore this email.`,
      ).catch(logMailError(user.id))
    },
  },
  // Only used for changing the email: the link goes to the NEW address and
  // the change happens once it is opened. Old addresses can't be relied on
  // (some imported accounts have made-up ones), so nothing is sent there.
  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      sendMail(
        user.email,
        "Confirm your new email",
        `Open this link to use this address for your ESD in ECS account:\n\n${url}\n\nIf you didn't ask for this, ignore this email.`,
      ).catch(logMailError(user.id))
    },
  },
  user: {
    changeEmail: { enabled: true },
    additionalFields: {
      username: { type: "string", required: true },
      nim: { type: "string", required: true },
      majorId: { type: "string", required: true },
      role: {
        type: "string",
        required: false,
        defaultValue: "student",
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
})

/** The signed-in user's session; looked up once per request (layout + page). */
export const getSession = cache(async () =>
  auth.api.getSession({ headers: await headers() }),
)
