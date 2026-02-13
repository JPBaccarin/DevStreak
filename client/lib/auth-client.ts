import { createAuthClient } from "better-auth/react";

/**
 * Cliente de autenticação para uso em componentes Client Side.
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
});

export const { signIn, signUp, signOut, useSession } = authClient;
