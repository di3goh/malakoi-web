import React from 'react';
import { createRoot } from 'react-dom/client';
import StoreHeader from './components/StoreHeader.jsx';
import StoreFooter from './components/StoreFooter.jsx';
import CampaignHero from './components/CampaignHero.jsx';
import useScrollReveal from './useScrollReveal.js';
import useAvailability, { isAvailable } from './useAvailability.js';
import { products, lowerProducts, getProductPricing } from './data/products.js';
import './styles.css';

const productHref = (name) => name === 'KIMONO JACKET' ? '/kimono-jacket.html' : `/producto-${encodeURIComponent(name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''))}.html`;

const featuredProducts = [
  lowerProducts.find((product) => product.name === 'CLASP JACKET'),
  products.find((product) => product.name === 'KNOT ZIP-UP JACKET'),
  lowerProducts.find((product) => product.name === 'KIMONO V3'),
  products.find((product) => product.name === 'MORI DENIM JACKET'),
  products.find((product) => product.name === 'J-JACKET'),
  lowerProducts.find((product) => product.name === 'CAMISA LOTUS'),
  products.find((product) => product.name === 'KIMONO JACKET'),
  lowerProducts.find((product) => product.name === 'BASIC TANK TOP'),
];

const nextProducts = ['PARACHUTE JOGGER', 'POLO 3/4', 'WIDE RAW DENIM PANTS', 'WIDE BAGGY CORDUROY']
  .map((name) => lowerProducts.find((product) => product.name === name));
const homeImages = {
  'CLASP JACKET': '/assets/images/home-clasp.jpg',
  'KNOT ZIP-UP JACKET': '/assets/images/home-knot.jpg',
  'KIMONO V3': '/assets/images/home-kimono-v3.jpg',
  'MORI DENIM JACKET': '/assets/images/home-mori.jpg',
  'J-JACKET': '/assets/images/home-j-jacket.png',
  'CAMISA LOTUS': '/assets/images/home-lotus.jpg',
  'KIMONO JACKET': '/assets/images/kimono-jacket-blue.png',
  'BASIC TANK TOP': '/assets/images/home-tank.jpg',
  'PARACHUTE JOGGER': '/assets/images/home-parachute.jpg',
  'POLO 3/4': '/assets/images/home-polo.jpg',
  'WIDE RAW DENIM PANTS': '/assets/images/home-wide-raw.jpg',
  'WIDE BAGGY CORDUROY': '/assets/images/home-wide-baggy.jpg',
};

function ProductCard({ product, priceOverrides }) {
  const pricing = getProductPricing(product, undefined, priceOverrides);
  const alternateImage = product.colors.slice(1).find((color) => color.image && color.image !== product.colors[0]?.image)?.image;
  return <a className="home-product-card" href={productHref(product.name)} data-reveal>
    <span className="home-product-image">
      <img src={homeImages[product.name] || product.image} alt={product.alt} loading="lazy" decoding="async" />
      {alternateImage && <img className="home-product-image-alternate" src={alternateImage} alt="" aria-hidden="true" loading="lazy" decoding="async" />}
    </span>
    <span className="home-product-info">
      <span className="home-product-category">{product.category}</span>
      <span className="home-product-name">{product.name}</span>
      <span className="home-product-details">
        <span className="home-product-swatches" role="img" aria-label={`Colores disponibles: ${product.colors.map((color) => color.name).join(', ')}`}>
          {product.colors.map((color) => <span className="home-product-swatch" key={color.name} aria-hidden="true" style={{ '--swatch': color.value }} />)}
        </span>
        <span className="home-product-price price-pair">{pricing.original && <del className="original-price">S/.{pricing.original}.00</del>}<span>S/.{pricing.price}.00</span></span>
      </span>
    </span>
  </a>;
}

function App() {
  useScrollReveal();
  const storeData = useAvailability();
  const availability = storeData.unavailable;

  return <>
    <a className="skip-link" href="#contenido">Saltar al contenido</a>
    <StoreHeader active="home" home />
    <main id="contenido" className="home-page" tabIndex={-1}>
      <h1 className="home-page-title">Malakoi · prendas con carácter para todos los días</h1>
      <CampaignHero />
      <section className="home-products-section" id="novedades" aria-labelledby="products-title">
        <h2 id="products-title">PARA CUALQUIER TIPO DE TEMPORADA</h2>
        <div className="home-product-grid home-product-grid-featured">
          {featuredProducts.filter((product) => isAvailable(availability, product.name)).map((product) => <ProductCard key={product.name} product={product} priceOverrides={storeData.prices} />)}
        </div>
      </section>
      <section className="home-editorial" id="nosotros" aria-label="Looks de la colección Malakoi" data-reveal>
        <img className="home-editorial-light-image" src="/assets/images/home-editorial-light.png" alt="Tres looks Malakoi: denim amplio, polerón negro y chaqueta azul" loading="lazy" decoding="async" />
        <img className="home-editorial-dark-image" src="/assets/images/home-editorial-dark.png" alt="" aria-hidden="true" loading="lazy" decoding="async" />
      </section>
      <section className="home-products-section home-next-products" id="seleccion" aria-labelledby="second-products-title">
        <h2 id="second-products-title">TU PRÓXIMA PIEZA FAVORITA</h2>
        <div className="home-product-grid home-product-grid-next">
          {nextProducts.filter((product) => isAvailable(availability, product.name)).map((product) => <ProductCard key={product.name} product={product} priceOverrides={storeData.prices} />)}
        </div>
      </section>
      <section className="community-section" aria-labelledby="community-title">
        <div className="community-heading"><h2 id="community-title">Etiqu&#233;tanos para que compartamos tu look <span>@MALAKOI.PE</span></h2></div>
        <div className="community-track-window"><div className="community-track">
          {[0, 1].map((copy) => <div className="community-track-group" key={copy} aria-hidden={copy === 1}>
            {['look-1.jpg','look-2.jpg','look-3.jpg','look-4.jpg','look-5.jpg','look-6.jpg','look-7.jpg','look-8.jpg'].map((image, index) => <div className="community-card" key={`${copy}-${image}`} aria-hidden="true"><img src={`/assets/images/community/${image}`} alt={`Look Malakoi de la comunidad ${index + 1}`} loading="lazy" /><span>@malakoi.pe</span></div>)}
          </div>)}
        </div></div>
      </section>
    </main>
    <StoreFooter />
  </>;
}

createRoot(document.getElementById('root')).render(<React.StrictMode><App /></React.StrictMode>);
