import { FieldValue } from 'firebase-admin/firestore';
import { services, requireAdmin, fail } from '../server/firebase-admin.js';
import { availabilityKey, catalog } from '../server/catalog.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { db, auth, adminUid } = services();
    await requireAdmin(req, auth, adminUid);
    if (req.method === 'GET') {
      const snapshot = await db.collection('availability').get();
      return res.status(200).json({ catalog: catalog.map(({ name, image, alt, colors, sizes }) => ({ name, image, alt, colors: colors?.map(({ name: colorName, image: colorImage, value }) => ({ name: colorName, image: colorImage || null, value })) || [], sizes: sizes || [] })), availability: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })) });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
    const { scope, name, color, size, active } = req.body || {};
    const key = availabilityKey(scope, name, color, size);
    if (!key || typeof active !== 'boolean') return res.status(400).json({ error: 'Disponibilidad inválida' });
    await db.collection('availability').doc(key.id).set({ ...key, active, updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid });
    return res.status(200).json({ ok: true });
  } catch (error) { return fail(res, error); }
}
