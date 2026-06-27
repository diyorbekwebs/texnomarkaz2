// src/api/billz.js
// Bu fayl frontend tomonida ishlaydi va bizning /api/products, /api/product
// (Vercel serverless function) endpointlariga so'rov yuboradi.
// Billz'ning o'zi bilan to'g'ridan-to'g'ri gaplashmaymiz - CORS sababli
// bevosita brauzerdan so'rov ishlamaydi, shu uchun proxy orqali ishlaymiz.
//
// Bu kod Vercel'ga deploy qilingandan keyin ishlaydi (/api papkasi
// Vercel Serverless Function sifatida avtomatik tanilinadi). Lokal
// npm start bilan sinab bo'lmaydi - Vercel'ga deploy qiling.

const API_BASE = "";

// USD narxni so'mga o'girish kursi. Productlar narxi Billz'da USD'da keladi,
// bizning UI esa so'mda ko'rsatadi. Bu qiymatni xohlasangiz o'zgartiring
// yoki keyinroq jonli kursga ulashimiz mumkin.
export const USD_TO_UZS = 12700;

/**
 * Billz mahsulotini bizning eski (statik data/product.js) formatiga moslab
 * qaytaradi - shunda ProductGrid, Filters kabi komponentlarni o'zgartirmasdan
 * ishlatish mumkin.
 */
function normalizeProduct(p) {
  const priceUzs = Math.round(
    (p.price || 0) * (p.currency === "USD" ? USD_TO_UZS : 1)
  );

  return {
    id: p.id,
    name: p.name,
    brand: p.brand || "Apple",
    category: "smartphone",
    price: priceUzs,
    oldPrice: null,
    tejam: null,
    stock: p.inStock ? 1 : 0,
    isNew: false,
    isSale: false,
    img: p.image || "/placeholder-phone.png",
    // Billz'ga xos qo'shimcha maydonlar - kerak bo'lganda ProductDetail'da
    // ishlatish uchun saqlab qo'yamiz
    memory: p.memory,
    condition: p.condition,
    batteryHealth: p.batteryHealth,
    region: p.region,
    box: p.box,
    sku: p.sku,
    barcode: p.barcode,
    description: p.description,
  };
}

/**
 * Productlar ro'yxatini Billz'dan oladi (bizning proxy orqali).
 * @param {Object} opts
 * @param {string} opts.search - qidiruv so'zi (masalan "16")
 * @param {number} opts.page
 * @param {number} opts.limit
 */
export async function fetchProducts({ search = "", page = 1, limit = 100 } = {}) {
  const params = new URLSearchParams({
    search,
    page: String(page),
    limit: String(limit),
  });

  const res = await fetch(`${API_BASE}/api/products?${params.toString()}`);

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Productlarni olishda xato: ${res.status}`);
  }

  const data = await res.json();

  return {
    count: data.count,
    products: (data.products || []).map(normalizeProduct),
  };
}

/**
 * Bitta mahsulotni ID bo'yicha oladi.
 */
export async function fetchProductById(id) {
  const res = await fetch(`${API_BASE}/api/product?id=${encodeURIComponent(id)}`);

  if (!res.ok) {
    const errBody = await res.json().catch(() => ({}));
    throw new Error(errBody.error || `Mahsulotni olishda xato: ${res.status}`);
  }

  const data = await res.json();
  return normalizeProduct(data.product);
}
