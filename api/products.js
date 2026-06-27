// api/products.js
// Frontend shu endpoint'ga so'rov yuboradi: /api/products?search=16&page=1&limit=20
// Bu funksiya orqa fonda Billz'ga avtorizatsiyalangan so'rov yuboradi va
// natijani frontend uchun qulay formatga (bizning UI kutadigan field nomlariga) o'tkazadi.

const { billzFetch, COMPANY_ID } = require("./_billz");

module.exports = async function handler(req, res) {
  // CORS - agar frontend boshqa domenda bo'lsa ham ishlashi uchun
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
    const { search = "", page = "1", limit = "20" } = req.query;

    if (!COMPANY_ID) {
      return res.status(500).json({
        error:
          "BILLZ_COMPANY_ID environment variable o'rnatilmagan. Vercel sozlamalarida qo'shing.",
      });
    }

    const params = new URLSearchParams({
      company_id: COMPANY_ID,
      search,
      page,
      limit,
    });

    const billzRes = await billzFetch(`/v2/products?${params.toString()}`);
    const billzData = await billzRes.json();

    if (!billzRes.ok) {
      return res.status(billzRes.status).json({
        error: "Billz'dan xato qaytdi",
        details: billzData,
      });
    }

    // Billz formatini bizning frontend kutadigan qulay formatga o'tkazamiz
    const products = (billzData.products || []).map(mapBillzProduct);

    return res.status(200).json({
      count: billzData.count || 0,
      products,
    });
  } catch (err) {
    console.error("Billz products xatosi:", err);
    return res.status(500).json({ error: err.message });
  }
};

function mapBillzProduct(p) {
  // Narx: birinchi do'kondagi retail_price'ni olamiz
  const priceInfo = (p.shop_prices && p.shop_prices[0]) || {};
  // Zaxira: birinchi do'kondagi active_measurement_value
  const stockInfo = (p.shop_measurement_values && p.shop_measurement_values[0]) || {};
  // Rasm: photos[] ichidan is_main:true bo'lganini, bo'lmasa main_image_url_full'ni olamiz
  const mainPhoto =
    (p.photos || []).find((ph) => ph.is_main) || (p.photos || [])[0];
  const image = mainPhoto?.photo_url || p.main_image_url_full || "";

  // custom_fields massivini { xotira: "128GB", xolati: "...", ... } obyektiga o'giramiz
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
