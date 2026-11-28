import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';

export function services() {
  const { FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL, FIREBASE_PRIVATE_KEY, ADMIN_UID, ADMIN_API_ENABLED } = process.env;
  if (ADMIN_API_ENABLED !== 'true' || !FIREBASE_PROJECT_ID || !FIREBASE_CLIENT_EMAIL || !FIREBASE_PRIVATE_KEY || !ADMIN_UID) {
    throw Object.assign(new Error('Servicio no configurado'), { status: 503 });
  }
  const app = getApps().find((item) => item.name === 'malakoi-server') || initializeApp({
    credential: cert({ projectId: FIREBASE_PROJECT_ID, clientEmail: FIREBASE_CLIENT_EMAIL, privateKey: FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') }),
  }, 'malakoi-server');
  return { db: getFirestore(app), auth: getAuth(app), adminUid: ADMIN_UID };
}

export async function requireAdmin(req, auth, adminUid) {
  const match = /^Bearer (\S+)$/.exec(req.headers.authorization || '');
  if (!match) throw Object.assign(new Error('No autorizado'), { status: 401 });
  let token;
  try { token = await auth.verifyIdToken(match[1], true); } catch { throw Object.assign(new Error('No autorizado'), { status: 401 }); }
  if (token.uid !== adminUid) throw Object.assign(new Error('No autorizado'), { status: 403 });
  return token;
}

export function fail(res, error) {
  const status = error.status || 500;
  if (status === 500) console.error('Error en API:', error.message);
  return res.status(status).json({ error: status === 500 ? 'Error interno' : error.message });
}
