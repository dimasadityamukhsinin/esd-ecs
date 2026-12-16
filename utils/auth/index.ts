import bcrypt from "bcryptjs"
import { betterAuth } from "better-auth"
import { drizzleAdapter } from "better-auth/adapters/drizzle"
import { nextCookies } from "better-auth/next-js"
import { headers } from "next/headers"
import { db } from "@/db"
import * as schema from "@/db/schema"
import { sendMail } from "@/utils/mail"

export const auth = betterAuth({
  database: drizzleAdapter(db, { provider: "pg", schema }),
  emailAndPassword: {
    enabled: true,
    // bcrypt, not Better Auth's default scrypt: the accounts imported from
    // Strapi keep their bcrypt hashes, so students keep their passwords.
    password: {
      hash: (password) => bcrypt.hash(password, 10),
      verify: ({ hash, password }) => bcrypt.compare(password, hash),
    },
    sendResetPassword: async ({ user, url }) => {
      void sendMail(
        user.email,
        "Reset your password",
        `Open this link to choose a new password:\n\n${url}\n\nIf you didn't ask for this, ignore this email.`,
      )
    },
  },
  user: {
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

export const getSession = async () =>
  auth.api.getSession({ headers: await headers() })
