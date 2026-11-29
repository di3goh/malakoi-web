import { FieldValue } from 'firebase-admin/firestore';
import { services, requireAdmin, fail } from '../server/firebase-admin.js';
import { availabilityKey, catalog, productPriceKey } from '../server/catalog.js';
import { getProductPricing } from '../src/data/products.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  try {
    const { db, auth, adminUid } = services();
    await requireAdmin(req, auth, adminUid);
    if (req.method === 'GET') {
      const [snapshot, pricesSnapshot] = await Promise.all([db.collection('availability').get(), db.collection('priceSettings').doc('current').get()]);
      const savedPrices = pricesSnapshot.data()?.prices || {};
      return res.status(200).json({
        catalog: catalog.map((product) => {
          const pricing = getProductPricing(product);
          return { name: product.name, category: product.category, image: product.image, alt: product.alt, colors: product.colors?.map(({ name: colorName, image: colorImage, value }) => ({ name: colorName, image: colorImage || null, value })) || [], sizes: product.sizes || [], defaultPricing: { regularPrice: pricing.original ?? pricing.price, offerEnabled: Boolean(pricing.original), offerPrice: pricing.original ? pricing.price : '' } };
        }),
        availability: snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() })),
        prices: Object.entries(savedPrices).map(([id, price]) => ({ id, ...price })),
      });
    }
    if (req.method !== 'POST') return res.status(405).json({ error: 'Método no permitido' });
    const { scope, name, color, size, active } = req.body || {};
    if (scope === 'pricing') {
      const key = productPriceKey(name);
      const regularPrice = Number(req.body?.regularPrice);
      const offerEnabled = req.body?.offerEnabled;
      const offerPrice = Number(req.body?.offerPrice);
      if (!key || !Number.isFinite(regularPrice) || regularPrice < 1 || regularPrice > 100000 || typeof offerEnabled !== 'boolean') {
        return res.status(400).json({ error: 'Precio inválido. Usa un monto entre S/ 1 y S/ 100,000.' });
      }
      if (offerEnabled && (!Number.isFinite(offerPrice) || offerPrice < 1 || offerPrice >= regularPrice)) {
        return res.status(400).json({ error: 'El precio de oferta debe ser mayor a S/ 0 y menor al precio normal.' });
      }
      const priceSettingsRef = db.collection('priceSettings').doc('current');
      await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(priceSettingsRef);
        const prices = snapshot.data()?.prices || {};
        prices[key.id] = { name: key.name, regularPrice, offerEnabled, ...(offerEnabled ? { offerPrice } : {}), updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid };
        transaction.set(priceSettingsRef, { prices });
      });
      return res.status(200).json({ ok: true });
    }
    const key = availabilityKey(scope, name, color, size);
    if (!key || typeof active !== 'boolean') return res.status(400).json({ error: 'Disponibilidad inválida' });
    await db.collection('availability').doc(key.id).set({ ...key, active, updatedAt: FieldValue.serverTimestamp(), updatedBy: adminUid });
    return res.status(200).json({ ok: true });
  } catch (error) { return fail(res, error); }
}
