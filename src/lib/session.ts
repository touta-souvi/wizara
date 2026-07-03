import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

// Clé secrète pour signer/vérifier les jetons (depuis .env)
const secret = new TextEncoder().encode(
  process.env.JWT_SECRET || 'dev-secret-please-set-JWT_SECRET'
);

export const SESSION_COOKIE = 'session';

export interface SessionPayload {
  userId: string;
  role: 'MINISTER' | 'SUPERVISOR' | 'EMPLOYEE';
  username: string;
}

/** Signe un jeton JWT valable 24h (exigence du cahier des charges). */
export async function signSession(payload: SessionPayload): Promise<string> {
  return await new SignJWT({ ...payload })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('24h')
    .sign(secret);
}

/** Vérifie un jeton et renvoie son contenu, ou null s'il est invalide/expiré. */
export async function verifySession(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret);
    return {
      userId: payload.userId as string,
      role: payload.role as SessionPayload['role'],
      username: payload.username as string,
    };
  } catch {
    return null;
  }
}

/** Lit la session de l'utilisateur courant à partir du cookie httpOnly (côté serveur). */
export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  return await verifySession(token);
}
