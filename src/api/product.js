// api/product.js
// Frontend shu endpoint'ga so'rov yuboradi: /api/product?id=<product_id>
// ProductDetail sahifasi uchun bitta mahsulot ma'lumotini qaytaradi.

const { billzFetch, COMPANY_ID } = require("./_billz");

module.exports = async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Faqat GET so'rovlar qabul qilinadi" });
  }

  try {
    const { id } = req.query;

    if (!id) {
      return res.status(400).json({ error: "id parametri kerak" });
    }
    if (!COMPANY_ID) {
      return res.status(500).json({
        error:
          "BILLZ_COMPANY_ID environment variable o'rnatilmagan. Vercel sozlamalarida qo'shing.",
      });
    }

    // Billz'da bitta productni ID bo'yicha olish uchun maxsus endpoint yo'q,
    // shuning uchun butun ro'yxatni sahifalab (har safar 500 tadan) qidiramiz.
    // Jami productlar soni (masalan 1351) limitdan oshib ketishi mumkin,
    // shuning uchun bir nechta sahifani ketma-ket so'raymiz.
    let found = null;
    const PAGE_SIZE = "500";
    for (let page = 1; page <= 5 && !found; page++) {
      const params = new URLSearchParams({
        company_id: COMPANY_ID,
        page: String(page),
        limit: PAGE_SIZE,
      });
      const billzRes = await billzFetch(`/v2/products?${params.toString()}`);
      const billzData = await billzRes.json();
      const products = billzData.products || [];
      found = products.find((p) => p.id === id);
      // Agar bu sahifa to'liq to'lmagan bo'lsa (PAGE_SIZE dan kam), demak
      // ro'yxat shu yerda tugagan - keyingi sahifani so'rashning hojati yo'q
      if (products.length < Number(PAGE_SIZE)) break;
    }

    if (!found) {
      return res.status(404).json({ error: "Mahsulot topilmadi" });
    }

    return res.status(200).json({ product: mapBillzProduct(found) });
  } catch (err) {
    console.error("Billz product xatosi:", err);
    return res.status(500).json({ error: err.message });
  }
};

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


