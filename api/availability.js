import { services, fail } from '../server/firebase-admin.js';

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Método no permitido' });
  // Availability is public storefront data. Cache it at Vercel's edge so
  // anonymous traffic does not trigger a Firestore read on every request.
  res.setHeader('Cache-Control', 'public, max-age=0, s-maxage=30, stale-while-revalidate=300');
  res.setHeader('Vercel-CDN-Cache-Control', 'public, s-maxage=30, stale-while-revalidate=300');
  try {
    const { db } = services();
    const snapshot = await db.collection('availability').where('active', '==', false).get();
    return res.status(200).json({ unavailable: snapshot.docs.map((doc) => {
      const { scope, name, color, size } = doc.data();
      return { scope, name, ...(color && { color }), ...(size && { size }) };
    }) });
  } catch (error) { return fail(res, error); }
}
