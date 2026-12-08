/**
 * E2E panel BYOK: isi form, uji koneksi, cek status, dan pastikan key
 * tersimpan sebagai ciphertext (bukan plaintext) di localStorage.
 */
import puppeteer from "puppeteer-core";

const BASE = process.env.E2E_BASE_URL ?? "http://localhost:3311";
const CHROME = process.env.CHROME_PATH ?? "/usr/bin/google-chrome";
const RAW_KEY = "sk-test-123";
const results = [];
const check = (name, ok, detail = "") => {
  results.push({ name, ok, detail });
  console.log(`${ok ? "PASS" : "FAIL"}  ${name}${detail ? `  (${detail})` : ""}`);
};


async function fill(selector, value) {
  await page.click(selector);
  await page.keyboard.down("Control");
  await page.keyboard.press("KeyA");
  await page.keyboard.up("Control");
  await page.keyboard.press("Backspace");
  await page.type(selector, value);
}

async function readFeedback() {
  // tunggu dua frame supaya React selesai commit
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  return page.$eval(".feedback", (el) => el.textContent.replace(/\s+/g, " ").trim());
}

async function waitSettled() {
  await page.waitForFunction(
    () => {
      const t = document.querySelector(".feedback")?.textContent ?? "";
      return /Tersambung|Gagal/.test(t) && !/Menguji/.test(t);
    },
    { timeout: 20000 },
  );
}

const browser = await puppeteer.launch({
  executablePath: CHROME,
  args: ["--no-sandbox"],
});
const page = await browser.newPage();
await page.setViewport({ width: 1440, height: 900 });
await page.goto(`${BASE}/settings/ai`, { waitUntil: "networkidle2" });

// 1. initial state: navbar chip says not configured
const chipBefore = await page.$eval("header a.pill", (el) => el.textContent.trim());
check("status awal belum disetel", /belum/i.test(chipBefore), chipBefore);

// 2. fill the three fields
await fill("#base-url-page", "http://127.0.0.1:4599/v1");
await fill("#api-key-page", RAW_KEY);
await fill("#model-page", "custom-model-xyz");

// 3. click test connection
await page.click('form button[type="submit"]');
await waitSettled();
const feedback = await readFeedback();
check("feedback koneksi sukses", /Tersambung/.test(feedback), feedback);
check("latensi dilaporkan", /\d+ms/.test(feedback), feedback);

// 4. navbar chip flips to connected
const chipAfter = await page.$eval("header a.pill", (el) => el.textContent.trim());
check("navbar jadi tersambung", /tersambung/i.test(chipAfter), chipAfter);

// 5. localStorage holds ciphertext, never the raw key
const storage = await page.evaluate(() => {
  const out = {};
  for (let i = 0; i < localStorage.length; i += 1) {
    const k = localStorage.key(i);
    out[k] = localStorage.getItem(k);
  }
  return out;
});
const blobKey = "snbt:ai:key";
const blob = storage[blobKey] ?? "";
let parsed = null;
try {
  parsed = JSON.parse(blob);
} catch {
  parsed = null;
}
check("ciphertext tersimpan", Boolean(parsed?.ct && parsed?.iv), blob.slice(0, 64));
check("api key tidak plaintext di localStorage", !blob.includes(RAW_KEY) && !JSON.stringify(storage).includes(RAW_KEY));
check("model tersimpan bebas", storage["snbt:ai:model"] === "custom-model-xyz", storage["snbt:ai:model"]);

// 6. reload: config persists, key still usable, status stays connected
await page.reload({ waitUntil: "networkidle2" });
const persisted = await page.$eval("#model-page", (el) => el.value);
check("model bertahan setelah reload", persisted === "custom-model-xyz", persisted);
const keyField = await page.$eval("#api-key-page", (el) => el.value);
check("key tidak ditaruh di field teks", keyField === "", JSON.stringify(keyField));

// 7. test again without re-typing the key (reads from IndexedDB)
await page.click('form button[type="submit"]');
await waitSettled();
const feedback2 = await readFeedback();
check("uji ulang memakai key dari IndexedDB", /Tersambung/.test(feedback2), feedback2);

// 8. wrong key surfaces a provider error
await page.evaluate(() => localStorage.removeItem("snbt:ai:verifiedAt"));
await fill("#api-key-page", "sk-salah");
await page.click('form button[type="submit"]');
await waitSettled();
const feedback3 = await readFeedback();
check("key salah ditolak jelas", /Gagal/.test(feedback3) && /ditolak/.test(feedback3), feedback3);

// 9. forget key clears storage
await page.click("button.btn--sm");
const cleared = await page.evaluate(() => localStorage.getItem("snbt:ai:key"));
check("lupakan key menghapus ciphertext", cleared === null, String(cleared));

await browser.close();

const failed = results.filter((r) => !r.ok);
console.log(`\n${results.length - failed.length}/${results.length} lolos`);
process.exit(failed.length ? 1 : 0);
