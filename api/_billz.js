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

module.exports = { billzFetch, getValidToken, COMPANY_ID };
