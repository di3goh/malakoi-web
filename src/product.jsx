import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ChevronRight, Minus, Plus, ShoppingBag } from 'lucide-react';
import StoreHeader from './components/StoreHeader.jsx';
import StoreFooter from './components/StoreFooter.jsx';
import WhatsAppOrderForm from './components/WhatsAppOrderForm.jsx';
import useScrollReveal from './useScrollReveal.js';
import useAvailability, { isAvailable } from './useAvailability.js';
import { products, lowerProducts, catalogProducts, getProductPricing } from './data/products.js';
import { addBagItem } from './data/bag.js';
import { formatProductPrice, readCurrency, USD_RATE } from './data/currency.js';
import './styles.css';
import './product.css';

const allProducts = [...catalogProducts, ...products, ...lowerProducts];
const slug = (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
const productHref = (name) => name === 'KIMONO JACKET' ? '/kimono-jacket.html' : `/producto-${encodeURIComponent(slug(name))}.html`;

function ProductPage() {
  useScrollReveal();
  const storeData = useAvailability();
  const availability = storeData.unavailable;
  const params = new URLSearchParams(window.location.search);
  const routeSlug = window.location.pathname.match(/^\/producto-(.+)\.html$/)?.[1] || '';
  const requested = params.get('item') || decodeURIComponent(routeSlug);
  const product = useMemo(() => allProducts.find((item) => slug(item.name) === requested) || products[0], [requested]);
  const isMori = product.name === 'MORI DENIM JACKET';
  const isKnot = product.name === 'KNOT ZIP-UP JACKET';
  const isLotus = product.name === 'CAMISA LOTUS';
  const isKimono = product.name === 'KIMONO JACKET';
  const isClasp = product.name === 'CLASP JACKET';
  const isJJacket = product.name === 'J-JACKET';
  const isKimonoV3 = product.name === 'KIMONO V3';
  const isWideBaggy = product.name === 'WIDE BAGGY CORDUROY';
  const isWideBaggyDenim = product.name === 'WIDE BAGGY DENIM';
  const isParachute = product.name === 'PARACHUTE JOGGER';
  const isParachuteV1 = product.name === 'PARACHUTE JOGGER V1';
  const isPolo34 = product.name === 'POLO 3/4';
  const isBasicTank = product.name === 'BASIC TANK TOP';
  const isWideRaw = product.name === 'WIDE RAW DENIM PANTS';
  const [variant, setVariant] = useState(() => product.sizeMeasurements || isKnot || isLotus || isKimono || isClasp || isJJacket || isKimonoV3 || isWideBaggy || isWideBaggyDenim || isParachute || isParachuteV1 || isPolo34 || isBasicTank || isWideRaw ? product.colors[0] : null);
  const [size, setSize] = useState(product.sizeMeasurements ? product.sizes[0] : isKnot || isLotus || isKimono || isClasp || isKimonoV3 || isWideBaggy || isWideBaggyDenim || isParachute || isParachuteV1 || isBasicTank || isWideRaw ? 'Estándar' : isJJacket ? 'M' : isPolo34 ? 'S' : 'S/M');
  const [extraPhoto, setExtraPhoto] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [currency, setCurrency] = useState(readCurrency);
  const canOrder = Boolean(variant) && isAvailable(availability, product.name, variant.name, size);
  const setStoreCurrency = (value) => { setCurrency(value); localStorage.setItem('malakoiCurrency', value); };
  const image = variant?.image || product.detailImage || product.image;
  const displayedImage = extraPhoto ? product.extraImage : image;
  const pricing = getProductPricing(product, variant, storeData.prices);
  const price = pricing.price;
  const recommendations = allProducts.filter((item) => item.name !== product.name && isAvailable(availability, item.name)).slice(0, 5);
  useEffect(() => {
    const title = `${product.name} · Malakoi`;
    const description = product.description || `Descubre ${product.name} en Malakoi. ${product.alt}.`;
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:title"]')?.setAttribute('content', title);
    document.querySelector('meta[property="og:description"]')?.setAttribute('content', description);
    document.querySelector('meta[property="og:image"]')?.setAttribute('content', new URL(image, window.location.origin).href);
    document.querySelector('meta[property="og:image:alt"]')?.setAttribute('content', product.alt);
    document.querySelector('meta[property="og:url"]')?.setAttribute('content', window.location.href);
    document.querySelector('meta[property="product:price:amount"]')?.setAttribute('content', String(price));
    document.querySelector('meta[name="twitter:title"]')?.setAttribute('content', title);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute('content', description);
    document.querySelector('meta[name="twitter:image"]')?.setAttribute('content', new URL(image, window.location.origin).href);
    const productSchema = document.querySelector('script[type="application/ld+json"]');
    if (productSchema) {
      try {
        const schema = JSON.parse(productSchema.textContent);
        if (schema.offers) schema.offers.price = String(price);
        productSchema.textContent = JSON.stringify(schema);
      } catch { /* Leave the static schema intact if its markup is invalid. */ }
    }
  }, [product, image, price]);

  const addToBag = () => {
    if (!canOrder) return;
    addBagItem({ name: product.name, price: `S/ ${price}.00`, usdPrice: pricing.usdPrice, image, color: variant?.name || '', size, quantity });
    setAdded(true);
    window.setTimeout(() => setAdded(false), 2200);
  };

  return <>
    <StoreHeader active="product" />
    <main id="contenido" className="product-page" tabIndex={-1}>
      <nav className="product-breadcrumb" aria-label="Ruta de navegación"><a href="/">Inicio</a><ChevronRight size={14} aria-hidden="true" /><a href="/catalogo.html">Catálogo</a><ChevronRight size={14} aria-hidden="true" /><span aria-current="page">{product.name}</span></nav>
      <div className="product-detail-layout" data-reveal>
        <section className="product-gallery" aria-label={`Fotos de ${product.name}`}>
          <div className="product-main-photo"><img src={displayedImage} alt={extraPhoto ? `${product.name} puesto en modelo` : variant ? `${product.name}, color ${variant.name}` : product.alt} fetchPriority="high" decoding="async" /></div>
          {product.colors.some((color) => color.image) && <div className="product-thumbnails" aria-label="Fotos por color">
            {product.colors.filter((color) => color.image).map((color) => { const available = isAvailable(availability, product.name, color.name); return <button key={color.name} disabled={!available} className={`${!extraPhoto && variant?.name === color.name ? 'is-selected ' : ''}${available ? '' : 'is-unavailable'}`} type="button" onClick={() => { setExtraPhoto(false); setVariant(color); }} aria-label={`Ver color ${color.name}${available ? '' : ', no disponible'}`} aria-pressed={!extraPhoto && variant?.name === color.name}><img src={color.image} alt="" loading="lazy" decoding="async" /></button>; })}
            {product.extraImage && <button type="button" className={extraPhoto ? 'is-selected' : ''} onClick={() => setExtraPhoto(true)} aria-label="Ver foto adicional" aria-pressed={extraPhoto}><img src={product.extraImage} alt="" loading="lazy" decoding="async" /></button>}
          </div>}
        </section>

        <section className="product-detail-copy" aria-labelledby="product-title">
          <p className="product-detail-category">{product.category}</p>
          <h1 id="product-title">{product.name}</h1>
          <p className="product-detail-subtitle">{product.description || 'Una pieza Malakoi para vestir a tu manera.'}</p>
          <div className="product-detail-price-row"><p className="product-detail-price price-pair">{pricing.original && <del className="original-price">{formatProductPrice(pricing.original, currency)}</del>}<span>{formatProductPrice(price, currency, pricing.usdPrice)}</span></p><label className="product-currency-control"><span>Moneda</span><select value={currency} onChange={(event) => setStoreCurrency(event.target.value)} aria-label="Elegir moneda"><option value="PEN">PEN · S/</option><option value="USD">USD · $</option></select><span className="currency-note">{pricing.usdPrice != null ? 'Precio en USD indicado' : 'USD referencial'}</span></label></div>
          {isClasp && <p className="product-shipping-note">Envío no incluido</p>}

          {product.colors.length > 0 && <fieldset className="product-option product-color-option"><legend>Color{variant ? `: ${variant.name}` : ''}</legend><div className="product-color-list">{product.colors.map((color) => { const available = isAvailable(availability, product.name, color.name); return <button type="button" key={color.name} disabled={!available} className={`product-color ${variant?.name === color.name ? 'is-selected' : ''}${available ? '' : ' is-unavailable'}`} onClick={() => { setExtraPhoto(false); setVariant(color); }} aria-label={`Seleccionar color ${color.name}${available ? '' : ', no disponible'}`} aria-pressed={variant?.name === color.name} title={`${color.name}${available ? '' : ' · No disponible'}`} style={{ '--product-swatch': color.value }}><span className="product-color-dot" /></button>; })}</div><p className="selected-color">{variant?.name || 'Selecciona un color'}</p></fieldset>}

          <fieldset className="product-option"><legend>Talla</legend><div className="product-size-list">{(product.sizes || (isKnot ? ['Estándar', 'L'] : isMori ? ['S/M', 'L'] : ['S', 'M', 'L', 'XL'])).map((item) => { const available = isAvailable(availability, product.name, variant?.name, item); return <button type="button" key={item} disabled={!available} className={`${size === item ? 'is-selected ' : ''}${available ? '' : 'is-unavailable'}`} aria-label={`Talla ${item}${available ? '' : ', no disponible'}`} aria-pressed={size === item} onClick={() => setSize(item)}>{item}</button>; })}</div></fieldset>

          {product.stockNote && <p className="product-stock-note">{product.stockNote}</p>}

          <div className="product-quantity-row"><span>Cantidad</span><div className="quantity-control" role="group" aria-label="Cantidad del producto"><button type="button" aria-label="Reducir cantidad" onClick={() => setQuantity((value) => Math.max(1, value - 1))}><Minus size={15} aria-hidden="true" /></button><output aria-live="polite">{quantity}</output><button type="button" aria-label="Aumentar cantidad" onClick={() => setQuantity((value) => value + 1)}><Plus size={15} aria-hidden="true" /></button></div></div>
          {!canOrder && <p>Selecciona una opción disponible.</p>}
          <button className="product-add-button" type="button" disabled={!canOrder} onClick={addToBag}><ShoppingBag size={17} />{added ? 'Añadido a tu bolsa' : 'Añadir a la bolsa'}</button>
          <button type="button" className="product-whatsapp-button" disabled={!canOrder} onClick={() => setOrderOpen(true)}><svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M20.52 3.48A11.85 11.85 0 0 0 12.05 0C5.47 0 .11 5.35.1 11.94c0 2.1.55 4.15 1.6 5.96L0 24l6.27-1.64a11.9 11.9 0 0 0 5.77 1.47h.01c6.58 0 11.94-5.35 11.95-11.94a11.87 11.87 0 0 0-3.48-8.41ZM12.05 21.8a9.9 9.9 0 0 1-5.05-1.38l-.36-.21-3.72.98.99-3.63-.24-.37a9.87 9.87 0 0 1-1.51-5.25c0-5.47 4.46-9.92 9.93-9.92a9.86 9.86 0 0 1 7.02 2.91 9.85 9.85 0 0 1 2.9 7.02c0 5.47-4.45 9.92-9.96 9.85Zm5.45-7.43c-.3-.15-1.77-.87-2.04-.97-.28-.1-.48-.15-.68.15-.2.3-.77.97-.94 1.17-.17.2-.35.22-.65.07-.3-.15-1.26-.46-2.4-1.48-.89-.79-1.49-1.77-1.66-2.07-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.38-.03-.53-.07-.15-.67-1.62-.92-2.22-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.53.07-.8.37-.28.3-1.05 1.02-1.05 2.49s1.07 2.89 1.22 3.09c.15.2 2.1 3.2 5.09 4.49.71.3 1.27.49 1.7.63.71.22 1.36.19 1.87.11.57-.09 1.77-.73 2.02-1.44.25-.72.25-1.33.18-1.45-.08-.13-.28-.2-.58-.35Z" /></svg>Pedir por WhatsApp</button>

          {product.sizeMeasurements && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: {product.material}</p><h3>TALLAS Y MEDIDAS</h3>{product.sizeMeasurements.map((measurement) => <div className="measurement" key={measurement.size}><strong>Talla {measurement.size}</strong><p>Largo {measurement.length} cm · Ancho {measurement.width} cm · Manga {measurement.sleeve} cm · Hombro {measurement.shoulder} cm</p></div>)}</section>}
          {isMori && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: DENIM 10 ONZAS 100% ALGODON</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar (equivalente a una S o M)</strong><p>Largo 61 cm · Ancho 62 cm · Hombro 24 cm · Manga 50 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 65 cm · Ancho 64 cm · Hombro 25,5 cm · Manga 53 cm</p></div></section>}
          {isKimono && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: RAW DENIM · PRENDA UNISEX</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Largo 60 cm · Ancho 63 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 65 cm · Ancho 64 cm</p></div></section>}
          {isLotus && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: DENIM 5 ONZAS</p><p className="material-label">Botones chinos hechos de cordón elástico · Corte boxy · Botones de camisa convencionales.</p><h3>TALLA ÚNICA ESTÁNDAR</h3><div className="measurement"><strong>Estándar</strong><p>Largo 61 cm · Ancho 60 cm</p></div></section>}
          {isJJacket && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">CASACA DE RAW DENIM RÍGIDO · FIT BOXY OVERSIZE · INSPIRADA EN EL ESTILO JAPANDI</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Talla S</strong><p>Largo 57 cm · Ancho 60 cm · Hombro 18 cm · Manga 55 cm</p></div><div className="measurement"><strong>Talla M</strong><p>Largo 59 cm · Ancho 62 cm · Hombro 18 cm · Manga 58 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 63 cm · Ancho 65 cm · Hombro 19 cm · Manga 60 cm</p></div></section>}
          {isKimonoV3 && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: DENIM 10 ONZAS</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Largo 65 cm · Ancho 54 cm · Hombro 29 cm · Manga 46 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 68 cm · Ancho 56 cm · Hombro 30 cm · Manga 48 cm</p></div></section>}
          {isWideBaggy && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: CORDUROY DE VENA ANCHA · CINTURA CON ELÁSTICO EN LA PARTE TRASERA</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Cintura 72–94 cm · Cadera 114 cm · Largo 103 cm · Ancho de pierna 72 cm (toda la vuelta) · Botapie 44 cm (toda la vuelta)</p></div><div className="measurement"><strong>Talla L</strong><p>Cintura 75–96 cm · Cadera 115 cm · Largo 104 cm · Ancho de pierna 74 cm (toda la vuelta) · Botapie 45 cm (toda la vuelta)</p></div></section>}
          {isWideBaggyDenim && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: DENIM 10 ONZAS · CINTURA CON ELÁSTICO EN LA PARTE TRASERA</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Cintura 72–94 cm · Cadera 114 cm · Largo 103 cm · Ancho de pierna 72 cm (toda la vuelta) · Botapie o basta 44 cm (toda la vuelta)</p></div><div className="measurement"><strong>Talla L</strong><p>Cintura 75–96 cm · Cadera 115 cm · Largo 104 cm · Ancho de pierna 74 cm (toda la vuelta) · Botapie o basta 45 cm (toda la vuelta)</p></div></section>}
          {isParachute && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">FIT SUPER WIDE</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Cintura 65–92 cm · Largo 107 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Cintura 67–95 cm · Largo 107 cm</p></div><div className="measurement"><strong>Medidas de pierna (ambas tallas)</strong><p>Ancho 37 cm · Contorno 74 cm · Basta 18 cm</p></div></section>}
          {isParachuteV1 && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles</h2><p className="material-label">MATERIAL: FRANELA 20/1 · NO SE DESPINTA · NO SE HACE BOLITAS</p></section>}
          {isPolo34 && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: 20/1 · ESTAMPADO EN 3D · FIT CORTE BOXY</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Talla S</strong><p>Largo 57 cm · Ancho 62 cm</p></div><div className="measurement"><strong>Talla M</strong><p>Largo 59 cm · Ancho 63 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 61 cm · Ancho 64 cm</p></div></section>}
          {isBasicTank && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: RIB GRUESO 100% ALGODÓN</p><h3>TALLA ESTÁNDAR (EQUIVALE A S/M)</h3><div className="measurement"><strong>Estándar</strong><p>Largo 60 cm · Ancho de 37 a 59 cm, se amolda al cuerpo</p></div></section>}
          {isWideRaw && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: DENIM 7 ONZAS · CINTURA ELÁSTICA</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Cintura 60–95 cm · Cadera 110 cm · Largo 103 cm · Botapie 88 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Cintura 62–99 cm · Cadera 112 cm · Largo 105 cm · Botapie 90 cm</p></div></section>}
          {isClasp && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: DENIM 12 ONZAS · PRENDA UNISEX</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Largo 62 cm · Ancho 64 cm · Hombro 17 cm · Manga 54 cm</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 66 cm · Ancho 65 cm · Hombro 18 cm · Manga 56 cm</p></div></section>}
          {isKnot && <section className="product-specifications" aria-labelledby="spec-title"><h2 id="spec-title">Detalles y medidas</h2><p className="material-label">MATERIAL: FRANELA 20/1. CONTIENE REACTIVO, ANTIPEELING Y NO SE DEFORMA.</p><p className="material-label">Nudos de cordones de algodón.</p><h3>TALLAS Y MEDIDAS</h3><div className="measurement"><strong>Estándar</strong><p>Largo 57 cm · Ancho axila a axila 60 cm · Manga 55 cm (sin contar el hombro) · Hombro 18 cm · Cintura 60 cm regulable</p></div><div className="measurement"><strong>Talla L</strong><p>Largo 62 cm · Ancho axila a axila 63 cm · Manga 58 cm · Hombro 19 cm · Cintura 62 cm</p></div></section>}
        </section>
      </div>
      <section className="related-products" aria-labelledby="related-title">
        <div className="related-heading"><p className="eyebrow">Completa tu look</p><h2 id="related-title">También te podría gustar</h2></div>
        <div className="related-grid">{recommendations.map((item) => <a className="related-card" data-reveal href={productHref(item.name)} key={item.name}>
          <span className="related-image"><img src={item.image} alt={item.alt} loading="lazy" decoding="async" /></span>
          <span className="related-category">{item.category}</span><strong>{item.name}</strong><span className="related-price price-pair">{getProductPricing(item, undefined, storeData.prices).original && <del className="original-price">{formatProductPrice(getProductPricing(item, undefined, storeData.prices).original, currency)}</del>}<span>{formatProductPrice(getProductPricing(item, undefined, storeData.prices).price, currency, getProductPricing(item, undefined, storeData.prices).usdPrice)}</span></span>
        </a>)}</div>
      </section>
    </main>
    <StoreFooter />
    {orderOpen && <WhatsAppOrderForm onClose={() => setOrderOpen(false)} currency={currency} item={{ name: product.name, color: variant?.name || 'Sin seleccionar', size, quantity, subtotalPen: price * quantity, subtotalUsd: (pricing.usdPrice ?? price * USD_RATE) * quantity, total: formatProductPrice(price * quantity, currency, pricing.usdPrice == null ? undefined : pricing.usdPrice * quantity) }} />}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><ProductPage /></React.StrictMode>);
