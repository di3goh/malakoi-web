import { services, fail } from '../server/firebase-admin.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });
  try {
    const { db } = services();
    const snapshot = await db.collection('availability').where('active', '==', false).get();
    return res.status(200).json({ unavailable: snapshot.docs.map((doc) => {
      const { scope, name, color, size } = doc.data();
      return { scope, name, ...(color && { color }), ...(size && { size }) };
    }) });
  } catch (error) { return fail(res, error); }
}
