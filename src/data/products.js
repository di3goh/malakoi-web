export const catalogProducts = [
  { name: 'PARACHUTE JOGGER V1', category: 'PANTALONES', image: '/assets/images/parachute-jogger-v1-cherry.png', alt: 'Parachute Jogger V1 color cereza', price: 80, description: 'Parachute Jogger V1 de franela 20/1: no se despinta y no se hace bolitas.', sizes: ['Estándar', 'L'], colors: [{ name: 'Cereza', value: '#8d1024', image: '/assets/images/parachute-jogger-v1-cherry.png' }], stockNote: 'Solo quedan 3 unidades' },
  {
    name: 'WIDE BAGGY DENIM', category: 'PANTALONES',
    image: '/assets/images/wide-baggy-denim-black.png', alt: 'Pantalón Wide Baggy Denim negro', price: 128, extraImage: '/assets/images/wide-baggy-denim-look.png', isNew: true,
    description: 'Pantalón wide baggy de denim de 10 onzas, con cintura elástica en la parte trasera.',
    sizes: ['Estándar', 'L'],
    colors: [
      { name: 'Negro', value: '#171719', image: '/assets/images/wide-baggy-denim-black.png' },
      { name: 'Azul', value: '#273348', image: '/assets/images/wide-baggy-denim-blue.png' },
    ],
  },
  {
    name: 'DENIM JACKET',
    isNew: true,
    category: 'DENIM',
    image: '/assets/images/denim-jacker-blue.png',
    alt: 'Denim Jacket azul de denim rígido con cierre frontal',
    price: 125,
    description: 'Chaqueta de denim rígido de 10 onzas con cierre frontal.',
    material: 'Denim 10 onzas (rígido)',
    sizes: ['Estándar', 'L'],
    sizeMeasurements: [
      { size: 'Estándar', length: 59, width: 58, sleeve: 60, shoulder: 15 },
      { size: 'L', length: 64, width: 62, sleeve: 63, shoulder: 17 },
    ],
    colors: [
      { name: 'Azul', value: '#34435d', image: '/assets/images/denim-jacker-blue.png' },
      { name: 'Negro', value: '#171719', image: '/assets/images/denim-jacker-black.png' },
    ],
  },
];

export const products = [
  { name: 'KIMONO JACKET', category: 'CHAQUETAS', image: '/assets/images/kimono-jacket-blue.png', alt: 'Kimono Jacket azul de denim raw con bolsillos amplios', price: 145, description: 'Chaqueta unisex de raw denim, con corte amplio y cierre frontal de broches.', sizes: ['Estándar', 'L'], measurements: 'Estándar: largo 60 cm · ancho 63 cm. Talla L: largo 65 cm · ancho 64 cm.', colors: [{ name: 'Azul', value: '#334967', image: '/assets/images/kimono-jacket-blue.png' }, { name: 'Negro', value: '#171717', image: '/assets/images/kimono-jacket-black.png' }] },
  { name: 'J-JACKET', category: 'ESENCIALES', image: '/2.jpg', alt: 'J-Jacket de raw denim rígido en corte boxy oversize', price: 122, description: 'Casaca de raw denim rígido inspirada en el estilo japandi. Fit boxy oversize.', sizes: ['S', 'M', 'L'], measurements: 'Talla S: largo 57 cm · ancho 60 cm · hombro 18 cm · manga 55 cm. Talla M: largo 59 cm · ancho 62 cm · hombro 18 cm · manga 58 cm. Talla L: largo 63 cm · ancho 65 cm · hombro 19 cm · manga 60 cm.', colors: [{ name: 'Azul madera', value: '#25334d', image: '/assets/images/j-jacket-blue-wood.jpg' }, { name: 'Plomo', value: '#878787', image: '/assets/images/j-jacket-gray.jpg' }, { name: 'Verde olivo', value: '#555747', image: '/assets/images/j-jacket-olive.jpg' }, { name: 'Café', value: '#49362c', image: '/assets/images/j-jacket-brown.jpg', price: 138 }, { name: 'Negro', value: '#222326', image: '/assets/images/j-jacket-black.jpg' }] },
  { name: 'MORI DENIM JACKET', category: 'DENIM', image: '/3.jpg', alt: 'Chaqueta denim azul Mori', sizes: ['S/M', 'L'], colors: [{ name: 'Azul', value: '#546579', image: '/assets/images/mori-denim-azul.jpg' }, { name: 'Pure Black', value: '#252525', image: '/assets/images/mori-denim-black.jpg' }, { name: 'Verde Sage', value: '#858873', image: '/assets/images/mori-denim-sage.jpg' }] },
  { name: 'KNOT ZIP-UP JACKET', category: 'CAPAS LIGERAS', image: '/4.jpg', alt: 'Chaqueta Knot Zip-Up con nudos de cordones', price: 130, sizes: ['Estándar', 'L'], colors: [{ name: 'VOID · Negro', value: '#292a2d', image: '/assets/images/knot-void.jpg' }, { name: 'FROST · Agatha', value: '#d8d9d8', image: '/assets/images/knot-frost.jpg' }, { name: 'CHERRY · Rojo', value: '#991c32', image: '/assets/images/knot-cherry.jpg' }, { name: 'Azul', value: '#263c5c', image: '/assets/images/knot-blue.jpg' }] },
];

export const lowerProducts = [
  { ...products[0], name: 'PARACHUTE JOGGER', category: 'PANTALONES', image: '/assets/images/parachute.jpg', alt: 'Parachute Jogger de fit super wide en color plomo', price: 95, description: 'Parachute Jogger de fit super wide, con cintura elástica y basta ajustada.', sizes: ['Estándar', 'L'], measurements: 'Estándar: cintura 65–92 cm · largo 107 cm. Talla L: cintura 67–95 cm · largo 107 cm. Ambas tallas: ancho de pierna 37 cm · contorno de pierna 74 cm · basta 18 cm.', colors: [{ name: 'Plomo', value: '#b5b6b4', image: '/assets/images/parachute-jogger-gray.jpg' }, { name: 'Negro', value: '#171719', image: '/assets/images/parachute-jogger-black.jpg' }] },
  { ...products[1], name: 'CAMISA LOTUS', category: 'CAMISAS', image: '/assets/images/lotus.jpg', alt: 'Camisa Lotus negra con botones chinos', price: 125, description: 'Denim de 5 onzas con botones chinos hechos de cordón elástico. Camisa de corte boxy.', sizes: ['Estándar'], measurements: 'Largo 61 cm · Ancho 60 cm', colors: [{ name: 'Negro', value: '#252528', image: '/assets/images/lotus.jpg' }, { name: 'Azul', value: '#334967', image: '/assets/images/lotus-azul.jpg' }] },
  { ...products[2], name: 'CLASP JACKET', category: 'CHAQUETAS', image: '/assets/images/clasp-jacket.jpg', alt: 'Clasp Jacket de denim con cierres metálicos', price: 199, usdPrice: 63, description: 'Chaqueta unisex de denim de 12 onzas con cierres metálicos.', sizes: ['Estándar', 'L'], measurements: 'Estándar: largo 62 cm · ancho 64 cm · hombro 17 cm · manga 54 cm. Talla L: largo 66 cm · ancho 65 cm · hombro 18 cm · manga 56 cm.', colors: [{ name: 'Negro', value: '#171717', image: '/assets/images/clasp-jacket-black.jpg' }, { name: 'Azul madera', value: '#33445b', image: '/assets/images/clasp-jacket-blue.jpg' }] },
  { ...products[3], name: 'KIMONO V3', category: 'CHAQUETAS', image: '/assets/images/kimono-v3.jpg', alt: 'Kimono V3 de denim de 10 onzas con manga amplia', price: 158, description: 'Kimono V3 de denim de 10 onzas, con silueta amplia y cordones frontales.', sizes: ['Estándar', 'L'], measurements: 'Estándar: largo 65 cm · ancho 54 cm · hombro 29 cm · manga 46 cm. Talla L: largo 68 cm · ancho 56 cm · hombro 30 cm · manga 48 cm.', colors: [{ name: 'Negro', value: '#222326', image: '/assets/images/kimono-v3-black.jpg' }, { name: 'Azul', value: '#34435d', image: '/assets/images/kimono-v3-blue.jpg' }, { name: 'Café', value: '#49362c', image: '/assets/images/kimono-v3-brown.jpg' }] },
  {
    ...products[0],
    name: 'BASIC TANK TOP',
    category: 'BÁSICOS',
    image: '/assets/images/basic-tank-top.jpg',
    alt: 'Basic Tank Top Malakoi de rib grueso 100% algodón',
    price: 45,
    description: 'Tank top de rib grueso 100% algodón, se amolda al cuerpo.',
    sizes: ['Estándar'],
    measurements: 'Talla estándar, equivale a S/M: largo 60 cm · ancho de 37 a 59 cm, se amolda al cuerpo.',
    colors: [
      { name: 'Negro', value: '#171719', image: '/assets/images/basic-tank-black.jpg' },
      { name: 'Azul', value: '#155194', image: '/assets/images/basic-tank-blue.jpg' },
      { name: 'Beige', value: '#b9a181', image: '/assets/images/basic-tank-beige.jpg' },
      { name: 'Rojo', value: '#981c32', image: '/assets/images/basic-tank-red.jpg' },
      { name: 'Denim', value: '#818865', image: '/assets/images/basic-tank-denim.jpg' },
    ],
  },
  { ...products[1], name: 'POLO 3/4', category: 'POLOS', image: '/assets/images/polo-34.jpg', detailImage: '/assets/images/polo-34-detail.jpg', alt: 'Polo Malakoi de manga tres cuartos con estampado 3D', price: 64, description: 'Polo 3/4 con estampado en 3D y fit de corte boxy.', sizes: ['S', 'M', 'L'], measurements: 'Talla S: largo 57 cm · ancho 62 cm. Talla M: largo 59 cm · ancho 63 cm. Talla L: largo 61 cm · ancho 64 cm.', colors: [{ name: 'Cherry', value: '#8f2638' }, { name: 'Sage', value: '#89917c' }, { name: 'Negro', value: '#222326' }, { name: 'Perla', value: '#e5e2dc' }] },
  { ...products[2], name: 'WIDE RAW DENIM PANTS', category: 'DENIM', image: '/assets/images/wide-raw.jpg', alt: 'Pantalón Wide Raw Denim de pierna amplia', price: 107, description: 'Pantalón wide raw de denim de 7 onzas con cintura elástica.', sizes: ['Estándar', 'L'], measurements: 'Estándar: cintura elástica 60–95 cm · cadera 110 cm · largo 103 cm · botapie 88 cm. Talla L: cintura elástica 62–99 cm · cadera 112 cm · largo 105 cm · botapie 90 cm.', colors: [{ name: 'Negro', value: '#222326', image: '/assets/images/wide-raw-black.jpg' }, { name: 'Azul', value: '#34435d', image: '/assets/images/wide-raw-blue.jpg' }, { name: 'Plomo', value: '#777a7d', image: '/assets/images/wide-raw-gray.jpg' }] },
  { ...products[3], name: 'WIDE BAGGY CORDUROY', category: 'PANTALONES', image: '/assets/images/wide-baggy.jpg', alt: 'Wide Baggy Corduroy de pana de vena ancha', price: 115, usdPrice: 45, description: 'Pantalón wide baggy de corduroy de vena ancha, con cintura elástica en la parte trasera.', sizes: ['Estándar', 'L'], measurements: 'Estándar: cintura 72–94 cm · cadera 114 cm · largo 103 cm · ancho de pierna 72 cm · botapie 44 cm. Talla L: cintura 75–96 cm · cadera 115 cm · largo 104 cm · ancho de pierna 74 cm · botapie 45 cm.', colors: [{ name: 'Negro', value: '#19191b', image: '/assets/images/wide-baggy-black.jpg' }, { name: 'Beige', value: '#b7a187', image: '/assets/images/wide-baggy-beige.jpg' }, { name: 'Café', value: '#493326', image: '/assets/images/wide-baggy-brown.jpg' }] },
];

const promotionalPrices = {
  'DENIM JACKET': [125, 100], 'WIDE BAGGY DENIM': [128, 112], 'PARACHUTE JOGGER V1': [80, 60],
  'CLASP JACKET': [199, 180], 'KNOT ZIP-UP JACKET': [130, 95],
  'KIMONO V3': [158, 120], 'MORI DENIM JACKET': [180, 150],
  'J-JACKET': [122, 105], 'KIMONO JACKET': [145, 96],
  'BASIC TANK TOP': [45, 38], 'PARACHUTE JOGGER': [95, 80],
  'WIDE RAW DENIM PANTS': [118, 105], 'WIDE BAGGY CORDUROY': [125, 110],
};
export const getProductPricing = (product, variant, priceOverrides = []) => {
  const savedPrice = priceOverrides.find((item) => item.name === product.name);
  if (savedPrice && Number.isFinite(Number(savedPrice.regularPrice))) {
    const regularPrice = Number(savedPrice.regularPrice);
    if (savedPrice.offerEnabled && Number.isFinite(Number(savedPrice.offerPrice))) {
      return { original: regularPrice, price: Number(savedPrice.offerPrice) };
    }
    return { price: regularPrice };
  }
  const offer = promotionalPrices[product.name];
  if (offer) return { original: variant?.price ?? offer[0], price: offer[1] };
  return { price: variant?.price ?? (product.name === 'POLO 3/4' ? 65 : product.price ?? 145), usdPrice: product.usdPrice };
};
