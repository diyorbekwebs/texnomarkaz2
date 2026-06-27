// api/product.js
// Frontend shu endpoint'ga so'rov yuboradi: /api/product?id=<product_id>
// ProductDetail sahifasi uchun bitta mahsulot ma'lumotini qaytaradi.
// Kesh orqali ishlaydi - shuning uchun juda tez javob beradi.

const { getAllBillzProducts, mapBillzProduct, COMPANY_ID } = require("./_billz");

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

    const all = await getAllBillzProducts();
    const found = all.find((p) => p.id === id);

    if (!found) {
      return res.status(404).json({ error: "Mahsulot topilmadi" });
    }

    return res.status(200).json({ product: mapBillzProduct(found) });
  } catch (err) {
    console.error("Billz product xatosi:", err);
    return res.status(500).json({ error: err.message });
  }
};