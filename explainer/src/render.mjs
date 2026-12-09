// Renders page/index.html frame by frame with Playwright and encodes with ffmpeg.
//   node src/render.mjs stills 12.5 40 ...   -> out/stills/t-12.50.png (check layout)
//   node src/render.mjs stills --scenes      -> one still near the end of every scene
//   node src/render.mjs video [workers=4]    -> out/video-clean.mp4 (no audio, no captions)
//   node src/render.mjs captions             -> out/captions/*.png + out/captions.txt (concat list)
import { chromium } from "playwright";
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "..");
const OUT = join(ROOT, "out");
const TL = JSON.parse(readFileSync(join(OUT, "timeline.json"), "utf8"));
const { fps, width, height, total } = TL;
const url = pathToFileURL(join(ROOT, "page/index.html")).href;
const [mode = "stills", ...args] = process.argv.slice(2);

async function openPage(browser) {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => console.error("page error:", e.message));
  await page.goto(url);
  await page.waitForFunction(() => window.__ready === true);
  await page.evaluate(() => document.fonts.ready);
  const missing = await page.evaluate(() => window.__missing);
  if (missing.length) console.warn("missing cues:", missing.join("; "));
  return page;
}
const shoot = (page, opts = {}) => page.locator("#stage").screenshot({ type: "jpeg", quality: 93, ...opts });

async function warm(page, t0) {
  // step forward so every tween initialises in order, exactly as a single forward render would
  for (let t = 0; t < t0; t += 0.25) await page.evaluate((x) => window.__seek(x), t);
  await page.evaluate((x) => window.__seek(x), t0);
}

if (mode === "stills") {
  const browser = await chromium.launch();
  const page = await openPage(browser);
  mkdirSync(join(OUT, "stills"), { recursive: true });
  const times = args[0] === "--scenes" ? TL.scenes.map((s) => s.end - 0.6) : args.map(Number);
  for (const t of times.sort((a, b) => a - b)) {
    // fresh page per still: seeking the timeline backwards across scenes does not restore state reliably
    await page.reload();
    await page.waitForFunction(() => window.__ready === true);
    await page.evaluate(() => document.fonts.ready);
    await warm(page, t);
    const f = join(OUT, "stills", `t-${t.toFixed(2)}.png`);
    await page.locator("#stage").screenshot({ path: f });
    console.log(f);
  }
  await browser.close();
}

if (mode === "video") {
  const workers = Number(args[0] || 4);
  const frames = Math.ceil(total * fps);
  const per = Math.ceil(frames / workers);
  const browser = await chromium.launch();
  const started = Date.now();
  const parts = await Promise.all(
    Array.from({ length: workers }, async (_, w) => {
      const from = w * per, to = Math.min(frames, from + per);
      const file = join(OUT, `part-${w}.mp4`);
      const page = await openPage(browser);
      await warm(page, from / fps);
      const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(fps), "-i", "-",
        "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", "-r", String(fps), file], { stdio: ["pipe", "inherit", "inherit"] });
      for (let f = from; f < to; f++) {
        await page.evaluate((x) => window.__seek(x), f / fps);
        const buf = await shoot(page);
        if (!ff.stdin.write(buf)) await new Promise((r) => ff.stdin.once("drain", r));
        if (w === 0 && (f - from) % 300 === 0) console.log(`worker 0: ${f - from}/${to - from} frames, ${((Date.now() - started) / 1000).toFixed(0)}s`);
      }
      ff.stdin.end();
      await new Promise((r, j) => ff.on("close", (c) => (c === 0 ? r() : j(new Error(`ffmpeg exit ${c}`)))));
      return file;
    }),
  );
  await browser.close();
  const list = join(OUT, "parts.txt");
  writeFileSync(list, parts.map((p) => `file '${p}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-c", "copy", join(OUT, "video-clean.mp4")]);
  parts.forEach((p) => rmSync(p));
  console.log(`video-clean.mp4: ${frames} frames in ${((Date.now() - started) / 1000).toFixed(0)}s`);
}

if (mode === "captions") {
  // one transparent PNG per cue, sized for the bottom band; mix.mjs overlays them
  const dir = join(OUT, "captions");
  rmSync(dir, { recursive: true, force: true });
  mkdirSync(dir, { recursive: true });
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width, height: 200 } });
  const capHtml = join(OUT, "captions.html");
  writeFileSync(capHtml, `<html><head><style>
    @font-face{font-family:Inter;src:url(${pathToFileURL(join(ROOT, "node_modules/@fontsource-variable/inter/files/inter-latin-wght-normal.woff2")).href}) format("woff2");font-weight:100 900}
    html,body{margin:0;background:transparent}
    #w{width:${width}px;height:200px;display:flex;align-items:center;justify-content:center}
    #c{max-width:900px;font:600 36px/1.3 Inter;color:#fff;background:rgba(30,30,30,.92);padding:14px 26px;border-radius:16px;text-align:center;letter-spacing:-.005em;-webkit-font-smoothing:antialiased}
  </style></head><body><div id="w"><div id="c"></div></div></body></html>`);
  // loaded from disk, not setContent: about:blank cannot load the local font file
  await page.goto(pathToFileURL(capHtml).href);
  await page.evaluate(() => document.fonts.load("600 36px Inter"));
  if (!(await page.evaluate(() => document.fonts.check("600 36px Inter")))) throw new Error("Inter did not load for captions");
  const lines = [];
  const blank = join(dir, "blank.png");
  await page.evaluate(() => (document.getElementById("c").style.visibility = "hidden"));
  await page.locator("#w").screenshot({ path: blank, omitBackground: true });
  await page.evaluate(() => (document.getElementById("c").style.visibility = "visible"));
  let t = 0;
  for (let i = 0; i < TL.cues.length; i++) {
    const c = TL.cues[i];
    if (c.s > t) lines.push(`file '${blank}'`, `duration ${(c.s - t).toFixed(3)}`);
    await page.evaluate((txt) => (document.getElementById("c").textContent = txt), c.text);
    const f = join(dir, `c${String(i).padStart(3, "0")}.png`);
    await page.locator("#w").screenshot({ path: f, omitBackground: true });
    lines.push(`file '${f}'`, `duration ${(c.e - c.s).toFixed(3)}`);
    t = c.e;
  }
  lines.push(`file '${blank}'`, `duration ${Math.max(0.1, total - t).toFixed(3)}`, `file '${blank}'`);
  writeFileSync(join(OUT, "captions.txt"), lines.join("\n"));
  await browser.close();
  console.log(`${TL.cues.length} caption images`);
}
