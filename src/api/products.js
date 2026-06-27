// api/products.js
// Frontend shu endpoint'ga so'rov yuboradi: /api/products?search=16&page=1&limit=20
// Bu funksiya barcha productlarni keshdan (yoki kerak bo'lsa Billz'dan) olib,
// qidiruv va sahifalashni o'zi (server tarafida) amalga oshiradi - shunda
// mijozlarga tezroq javob beriladi.

const { getAllBillzProducts, mapBillzProduct, COMPANY_ID } = require("./_billz");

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

    const all = await getAllBillzProducts();

    // Qidiruv - product nomida (kichik-katta harf farqsiz) qidiramiz
    const searchLower = search.toLowerCase().trim();
    const filtered = searchLower
      ? all.filter((p) => (p.name || "").toLowerCase().includes(searchLower))
      : all;

    // Sahifalash
    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.max(1, parseInt(limit, 10) || 20);
    const start = (pageNum - 1) * limitNum;
    const pageItems = filtered.slice(start, start + limitNum);

    const products = pageItems.map(mapBillzProduct);

    return res.status(200).json({
      count: filtered.length,
      products,
    });
  } catch (err) {
    console.error("Billz products xatosi:", err);
    return res.status(500).json({ error: err.message });
  }
};