// Pembantu tes: memuat Playwright dan menyediakan peramban.
// Jalankan lewat `npm test` (lihat tests/README.md). Tes memakai data contoh buatan sendiri, bukan data santri.
export async function muatPlaywright() {
  let pw;
  try { pw = await import("playwright"); }
  catch { pw = await import("playwright-core"); }
  const chromium = pw.chromium || (pw.default && pw.default.chromium);
  const asli = chromium.launch.bind(chromium);
  chromium.launch = (o = {}) => asli({ executablePath: process.env.CHROMIUM_PATH || undefined, ...o });
  return chromium;
}
