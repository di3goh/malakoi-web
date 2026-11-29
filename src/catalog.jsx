import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { ArrowRight, ChevronDown, ChevronRight, Heart, Search, X, SlidersHorizontal } from 'lucide-react';
import StoreHeader from './components/StoreHeader.jsx';
import StoreFooter from './components/StoreFooter.jsx';
import useScrollReveal from './useScrollReveal.js';
import useAvailability, { isAvailable } from './useAvailability.js';
import { products, lowerProducts, catalogProducts, getProductPricing } from './data/products.js';
import { addBagItem } from './data/bag.js';
import { formatProductPrice, readCurrency } from './data/currency.js';
import './styles.css';
import './catalog.css';

const allProducts = [...catalogProducts, ...products, ...lowerProducts].sort((a, b) => Number(a.name === 'PARACHUTE JOGGER V1') - Number(b.name === 'PARACHUTE JOGGER V1'));
const productHref = (name) => name === 'KIMONO JACKET' ? '/kimono-jacket.html' : `/producto-${encodeURIComponent(name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))}.html`;
const categories = [...new Set(allProducts.map((product) => product.category))];
const categoryLabel = (category) => ({ CHAQUETAS: 'Chaquetas', DENIM: 'Denim', PANTALONES: 'Pantalones', CAMISAS: 'Camisas', BÁSICOS: 'Básicos', POLOS: 'Polos', ESENCIALES: 'Esenciales', 'CAPAS LIGERAS': 'Capas ligeras' }[category] || category);

function Catalog() {
  useScrollReveal();
  const storeData = useAvailability();
  const availability = storeData.unavailable;
  const [category, setCategory] = useState('all');
  const [sort, setSort] = useState('featured');
  const [query, setQuery] = useState('');
  const [minPrice, setMinPrice] = useState(0);
  const [maxPrice, setMaxPrice] = useState(250);
  const [openSections, setOpenSections] = useState({ category: true, price: true });
  const [saved, setSaved] = useState([]);
  const [selected, setSelected] = useState(null);
  const [currency, setCurrency] = useState(readCurrency);
  const setStoreCurrency = (value) => { setCurrency(value); localStorage.setItem('malakoiCurrency', value); };

  const visibleProducts = useMemo(() => {
    const list = allProducts.filter((product) => isAvailable(availability, product.name) && (category === 'all' || product.category === category) && product.name.toLowerCase().includes(query.toLowerCase()) && getProductPricing(product, undefined, storeData.prices).price >= minPrice && (maxPrice === 250 || getProductPricing(product, undefined, storeData.prices).price <= maxPrice));
    if (sort === 'az') list.sort((a, b) => a.name.localeCompare(b.name));
    if (sort === 'newest') list.reverse();
    return list;
  }, [category, sort, query, minPrice, maxPrice, availability, storeData.prices]);

  const toggleSection = (section) => setOpenSections((current) => ({ ...current, [section]: !current[section] }));

  useEffect(() => {
    const closeOnEscape = (event) => { if (event.key === 'Escape') setSelected(null); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, []);

  const addToBag = () => {
    if (!selected) return;
    const pricing = getProductPricing(selected, undefined, storeData.prices);
    addBagItem({ name: selected.name, price: `S/ ${pricing.price}.00`, usdPrice: pricing.usdPrice, image: selected.image, quantity: 1 });
    setSelected(null);
  };
  const toggleSaved = (name) => setSaved((current) => current.includes(name) ? current.filter((item) => item !== name) : [...current, name]);

  return <>
    <StoreHeader active="catalog" />
    <main id="contenido" className="catalog-main" tabIndex={-1}>
      <div className="catalog-breadcrumb"><a href="/">Inicio</a><ChevronRight size={14} aria-hidden="true" /><span>Catálogo</span></div>
      <section className="catalog-tools" aria-label="Filtrar catálogo">
        <aside className="catalog-sidebar" aria-label="Filtros de productos">
          <div className="catalog-filter-heading"><SlidersHorizontal size={17} aria-hidden="true"/><h2>Filtrar productos</h2><button type="button" onClick={() => { setCategory('all'); setMinPrice(0); setMaxPrice(250); setQuery(''); }} aria-label="Limpiar filtros">Limpiar</button></div>
          <section className="catalog-filter-section catalog-sort-section">
            <label className="catalog-filter-section-title" htmlFor="catalog-sort">Ordenar por</label>
            <span className="catalog-sort-select-wrap"><select id="catalog-sort" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Recomendados</option><option value="newest">Más recientes</option><option value="az">Nombre A–Z</option></select><ChevronDown size={15} aria-hidden="true" /></span>
          </section>
          <section className="catalog-filter-section">
            <button type="button" className="catalog-filter-section-title" aria-expanded={openSections.category} onClick={() => toggleSection('category')}><span>Categoría</span><ChevronDown size={17} className={openSections.category ? 'is-open' : ''} /></button>
            {openSections.category && <div className="catalog-category-list"><label className="catalog-category-option"><input type="radio" name="catalog-category" checked={category === 'all'} onChange={() => setCategory('all')} /><span>Todas las prendas</span><small>{allProducts.length}</small></label>{categories.map((item) => <label className="catalog-category-option" key={item}><input type="radio" name="catalog-category" checked={category === item} onChange={() => setCategory(item)} /><span>{categoryLabel(item)}</span><small>{allProducts.filter((product) => product.category === item).length}</small></label>)}</div>}
          </section>
          <section className="catalog-filter-section catalog-price-section">
            <button type="button" className="catalog-filter-section-title" aria-expanded={openSections.price} onClick={() => toggleSection('price')}><span>Precio</span><ChevronDown size={17} className={openSections.price ? 'is-open' : ''} /></button>
            {openSections.price && <div className="catalog-range-wrap"><div className="catalog-range-inputs"><input aria-label="Precio mínimo en soles" type="range" min="0" max="250" step="5" value={minPrice} onChange={(event) => setMinPrice(Math.min(Number(event.target.value), maxPrice))} /><input aria-label="Precio máximo en soles" type="range" min="0" max="250" step="5" value={maxPrice} onChange={(event) => setMaxPrice(Math.max(Number(event.target.value), minPrice))} /></div><div className="catalog-range-label"><span>Rango:</span><strong>S/ {minPrice} – S/ {maxPrice === 250 ? '250+' : maxPrice}</strong></div></div>}
          </section>
          <section className="catalog-filter-section catalog-sort-section">
            <label className="catalog-filter-section-title" htmlFor="catalog-currency">Moneda</label>
            <span className="catalog-sort-select-wrap"><select id="catalog-currency" value={currency} onChange={(event) => setStoreCurrency(event.target.value)}><option value="PEN">PEN · S/</option><option value="USD">USD · $</option></select><ChevronDown size={15} aria-hidden="true" /></span><small className="catalog-currency-note">USD referencial · filtro de precio en soles</small>
          </section>
        </aside>
        <div className="catalog-listing">
          <div className="catalog-listing-tools"><label className="catalog-search"><Search size={17} strokeWidth={1.8} aria-hidden="true" /><input aria-label="Buscar por nombre de prenda" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Buscar prendas…" /></label></div>
          <div className="catalog-mobile-selects" aria-label="Filtros de productos">
            <div className="catalog-mobile-select"><select aria-label="Ordenar por" value={sort} onChange={(event) => setSort(event.target.value)}><option value="featured">Ordenar por</option><option value="newest">Más recientes</option><option value="az">Nombre A–Z</option></select><ChevronDown size={15} aria-hidden="true" /></div>
            <div className="catalog-mobile-select"><select aria-label="Categoría" value={category} onChange={(event) => setCategory(event.target.value)}><option value="all">Categoría</option>{categories.map((item) => <option key={item} value={item}>{categoryLabel(item)}</option>)}</select><ChevronDown size={15} aria-hidden="true" /></div>
            <div className={'catalog-mobile-select catalog-mobile-price' + (maxPrice < 250 || minPrice > 0 ? ' is-active' : '')}><select aria-label="Precio máximo en soles" value={maxPrice} onChange={(event) => { setMinPrice(0); setMaxPrice(Number(event.target.value)); }}><option value="250">Precio</option>{![100,150,200,250].includes(maxPrice) && <option value={maxPrice}>Hasta S/ {maxPrice}</option>}<option value="100">Hasta S/ 100</option><option value="150">Hasta S/ 150</option><option value="200">Hasta S/ 200</option></select><ChevronDown size={15} aria-hidden="true" /></div>
          </div>
          <div className="catalog-results"><p>{visibleProducts.length} {visibleProducts.length === 1 ? 'prenda' : 'prendas'}</p></div>
          <section className="product-grid catalog-product-grid" aria-label="Productos del catálogo">
        {visibleProducts.map((product) => <article className="product-card catalog-product-card" data-reveal key={product.name}>
          <a className="catalog-product-link" href={productHref(product.name)}><span className="product-image catalog-image-button"><img src={product.image} alt={product.alt} loading="lazy" decoding="async" /></span>
          <div className="product-info"><p className="product-category">{product.category}</p><h2>{product.name}</h2><div className="product-bottom"><div className="swatches" role="img" aria-label={`Colores: ${product.colors.map((color) => `${color.name}${isAvailable(availability, product.name, color.name) ? ' disponible' : ' no disponible'}`).join('; ')}`}>{product.colors.map((color) => { const available = isAvailable(availability, product.name, color.name); return <span className={`swatch${available ? '' : ' is-unavailable'}`} key={color.name} aria-hidden="true" title={`${color.name}${available ? '' : ' · No disponible'}`} style={{ '--swatch': color.value }} />; })}</div><span className="price price-pair">{getProductPricing(product, undefined, storeData.prices).original && <del className="original-price">{formatProductPrice(getProductPricing(product, undefined, storeData.prices).original, currency)}</del>}<span>{formatProductPrice(getProductPricing(product, undefined, storeData.prices).price, currency, getProductPricing(product, undefined, storeData.prices).usdPrice)}</span></span></div></div></a>
          {product.isNew && <span className="catalog-new-badge">NUEVO</span>}
          <button className={`save-button ${saved.includes(product.name) ? 'is-saved' : ''}`} type="button" aria-label={`${saved.includes(product.name) ? 'Quitar de' : 'Añadir a'} favoritos: ${product.name}`} aria-pressed={saved.includes(product.name)} onClick={() => toggleSaved(product.name)}><Heart size={18} fill={saved.includes(product.name) ? 'currentColor' : 'none'} /></button>
        </article>)}
        {visibleProducts.length === 0 && <p className="catalog-empty">No encontramos prendas con esos filtros.</p>}
          </section>
        </div>
      </section>
    </main>
    <StoreFooter />
    {selected && <div className="catalog-modal-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setSelected(null); }}><section className="catalog-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><button className="catalog-modal-close" type="button" aria-label="Cerrar detalles" onClick={() => setSelected(null)}><X /></button><img src={selected.image} alt={selected.alt} /><div className="catalog-modal-copy"><p className="eyebrow">{selected.category}</p><h2 id="modal-title">{selected.name}</h2><p>Una prenda Malakoi para acompañarte temporada tras temporada.</p><strong className="price-pair">{getProductPricing(selected, undefined, storeData.prices).original && <del className="original-price">{formatProductPrice(getProductPricing(selected, undefined, storeData.prices).original, currency)}</del>}<span>{formatProductPrice(getProductPricing(selected, undefined, storeData.prices).price, currency, getProductPricing(selected, undefined, storeData.prices).usdPrice)}</span></strong><button className="catalog-add-button" type="button" onClick={addToBag}>Añadir a la bolsa <ArrowRight size={16} /></button></div></section></div>}
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><Catalog /></React.StrictMode>);
