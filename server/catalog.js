import { createHash } from 'node:crypto';
import { catalogProducts, products, lowerProducts } from '../src/data/products.js';

export const catalog = [...catalogProducts, ...products, ...lowerProducts];
export function productPriceKey(name) {
  const product = catalog.find((item) => item.name === name);
  if (!product) return null;
  return { id: createHash('sha256').update(JSON.stringify(['price', name])).digest('hex'), name };
}

export function availabilityKey(scope, name, color, size) {
  const product = catalog.find((item) => item.name === name);
  if (!product || !['product', 'color', 'size'].includes(scope)) return null;
  if (scope !== 'product' && !product.colors?.some((item) => item.name === color)) return null;
  if (scope === 'size' && !product.sizes?.includes(size)) return null;
  const parts = scope === 'product' ? [scope, name] : scope === 'color' ? [scope, name, color] : [scope, name, color, size];
  return { id: createHash('sha256').update(JSON.stringify(parts)).digest('hex'), scope, name, ...(scope !== 'product' && { color }), ...(scope === 'size' && { size }) };
}
