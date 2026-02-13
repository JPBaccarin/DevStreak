import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { db } from "./db";
import * as schema from "./db/schema";

/**
 * Configuração central do Better Auth para Next.js 16.
 * O plugin nextCookies() é essencial para persistência entre Server Actions e o Banco.
 */
export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
  },
  secret: process.env.BETTER_AUTH_SECRET,
  plugins: [
    nextCookies(), // Deve ser o último plugin
  ],
});
