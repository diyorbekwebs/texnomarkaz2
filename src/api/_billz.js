// api/_billz.js
// Billz API bilan ishlash uchun yordamchi funksiyalar.
// Token xotirada (in-memory) keshlanadi: Vercel serverless function "issiq"
// turganda (consecutive so'rovlarda) qayta login qilinmaydi. Funksiya "sovub"
// qolsa (cold start) kesh tozalanadi va birinchi so'rovda qayta login bo'ladi -
// bu normal holat, Vercel'ning ishlash tartibi shunday.

const BILLZ_BASE_URL = "https://api-admin.billz.ai";
const SECRET_TOKEN = process.env.BILLZ_SECRET_TOKEN;
const COMPANY_ID = process.env.BILLZ_COMPANY_ID;

// Modul darajasidagi o'zgaruvchi - shu funksiya "issiq" turganda saqlanadi
let cachedToken = null;
let cachedTokenExpiresAt = 0; // unix ms

async function loginToBillz() {
  if (!SECRET_TOKEN) {
    throw new Error(
      "BILLZ_SECRET_TOKEN environment variable o'rnatilmagan. Vercel loyihasi sozlamalarida (Settings -> Environment Variables) qo'shing."
    );
  }

  const res = await fetch(`${BILLZ_BASE_URL}/v1/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ secret_token: SECRET_TOKEN }),
  });

  const data = await res.json();

  if (!res.ok || data.code !== 200) {
    throw new Error(
      `Billz login xato: ${res.status} - ${data.message || "noma'lum xato"}`
    );
  }

  const { access_token, expires_in } = data.data;

  cachedToken = access_token;
  // expires_in soniyada keladi (masalan 1296000 = 15 kun).
  // Xavfsizlik uchun amal qilish muddatidan 60 soniya oldin eskirgan deb hisoblaymiz.
  cachedTokenExpiresAt = Date.now() + (expires_in - 60) * 1000;

  return cachedToken;
}

// Har doim ishlatish mumkin bo'lgan tokenni qaytaradi.
// Agar kesh bo'sh yoki eskirgan bo'lsa, avtomatik qayta login qiladi.
async function getValidToken() {
  if (cachedToken && Date.now() < cachedTokenExpiresAt) {
    return cachedToken;
  }
  return await loginToBillz();
}

// Billz'ga avtorizatsiyalangan so'rov yuboradi.
// 401 qaytsa (token amal qilmay qolgan bo'lsa ham), bir marta qayta login qilib qayta urinadi.
async function billzFetch(path, options = {}) {
  let token = await getValidToken();

  const doFetch = (tok) =>
    fetch(`${BILLZ_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.headers || {}),
        Authorization: `Bearer ${tok}`,
        "Content-Type": "application/json",
      },
    });

  let res = await doFetch(token);

  if (res.status === 401) {
    // token kutilmaganda amal qilmay qolgan - keshni tozalab qayta urinish
    cachedToken = null;
    token = await loginToBillz();
    res = await doFetch(token);
  }

  return res;
}

// ===================== PRODUCTLAR KESHI =====================
// Mijozlar har safar saytga kirganda Billz'ga so'rov yubormasligi uchun,
// barcha productlarni xotirada (in-memory) 5 daqiqaga keshlaymiz.
// Shu vaqt ichida har qanday so'rov darhol (Billz'ga murojaat qilmasdan)
// keshdan javob oladi - bu tezlikni o'n martalab oshiradi.
//
// TEZLIK STRATEGIYASI: birinchi mijoz kelganda butun 1351 productni kutib
// o'tirmaymiz - faqat 1-sahifani (500 ta) tezda olib, darhol qaytaramiz.
// Qolgan sahifalarni orqa fonda (background) yuklab, kesh to'lganda
// avtomatik to'liq ro'yxatga almashtiramiz.

let allProductsCache = null; // to'liq ro'yxat (background yuklangandan keyin)
let allProductsCacheAt = 0;
let backgroundLoadPromise = null; // davom etayotgan to'liq yuklash
const CACHE_TTL_MS = 5 * 60 * 1000; // 5 daqiqa
const PAGE_SIZE = "500";

async function fetchBillzPage(page) {
  const params = new URLSearchParams({
    company_id: COMPANY_ID,
    page: String(page),
    limit: PAGE_SIZE,
  });
  const res = await billzFetch(`/v2/products?${params.toString()}`);
  const data = await res.json();
  return data.products || [];
}

async function loadAllPagesInBackground() {
  const all = [];
  for (let page = 1; page <= 6; page++) {
    const products = await fetchBillzPage(page);
    all.push(...products);
    if (products.length < Number(PAGE_SIZE)) break;
  }
  allProductsCache = all;
  allProductsCacheAt = Date.now();
  backgroundLoadPromise = null;
  return all;
}

// Tez javob uchun: agar to'liq kesh tayyor bo'lsa - shuni qaytaradi.
// Aks holda faqat 1-sahifani tezda olib qaytaradi va orqa fonda
// qolganini yuklashni boshlaydi (keyingi so'rovlar uchun).
async function getAllBillzProducts() {
  const isFresh = allProductsCache && Date.now() - allProductsCacheAt < CACHE_TTL_MS;
  if (isFresh) {
    return allProductsCache;
  }

  // Agar background yuklash allaqachon ketayotgan bo'lsa, shuni kutamiz
  // (bir vaqtda bir nechta so'rov kelsa, Billz'ga ortiqcha so'rov ketmasin)
  if (backgroundLoadPromise) {
    return backgroundLoadPromise;
  }

  // Kesh eskirgan/yo'q: tezroq javob uchun avval 1-sahifani olamiz,
  // to'liq ro'yxatni esa orqa fonda yuklashni boshlaymiz
  const firstPage = await fetchBillzPage(1);

  if (firstPage.length < Number(PAGE_SIZE)) {
    // Productlar shu birinchi sahifaga sig'gan ekan - to'liq ro'yxat shu
    allProductsCache = firstPage;
    allProductsCacheAt = Date.now();
    return firstPage;
  }

  // Productlar ko'p ekan - orqa fonda qolganini yuklashni boshlaymiz,
  // hozircha esa 1-sahifani qaytaramiz (mijoz kutmaydi)
  backgroundLoadPromise = loadAllPagesInBackground();
  return firstPage;
}

module.exports = { billzFetch, getValidToken, getAllBillzProducts, mapBillzProduct, COMPANY_ID };

function mapBillzProduct(p) {
  const priceInfo = (p.shop_prices && p.shop_prices[0]) || {};
  const stockInfo = (p.shop_measurement_values && p.shop_measurement_values[0]) || {};
  const mainPhoto =
    (p.photos || []).find((ph) => ph.is_main) || (p.photos || [])[0];
  const image = mainPhoto?.photo_url || p.main_image_url_full || "";

  const customFields = {};
  (p.custom_fields || []).forEach((cf) => {
    customFields[cf.custom_field_system_name?.toLowerCase()] = cf.custom_field_value;
  });

  return {
    id: p.id,
    name: p.name,
    sku: p.sku,
    barcode: p.barcode,
    brand: p.brand_name || "",
    category: p.categories?.[0]?.name || "",
    image,
    price: priceInfo.retail_price || 0,
    currency: priceInfo.retail_currency || "USD",
    inStock: (stockInfo.active_measurement_value || 0) > 0,
    description: stripHtml(p.description || ""),
    memory: customFields["xotira"] || "",
    condition: customFields["xolati"] || "",
    batteryHealth: customFields["yomkost"] || "",
    region: customFields["region"] || "",
    box: customFields["korobka"] || "",
    updatedAt: p.updated_at,
  };
}

function stripHtml(html) {
  return html.replace(/<[^>]*>/g, "").trim();
}