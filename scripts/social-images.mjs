// Draws public/social/<language>/<page>.jpg (1200 x 630), the cards that other apps show for a link, with the logo, the fonts,
// the clothes and the screens of the app. Run "pnpm social-images" after a change of a text in meta.social, the slogan, the
// logo or a screenshot, and commit the pictures.
import { mkdirSync, readdirSync, readFileSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

/** Some apps, WhatsApp for example, show no picture that is much larger. */
const MAX_BYTES = 300_000;
const root = fileURLToPath(new URL("../", import.meta.url));
const read = (file) => readFileSync(root + file, "utf8");
const data = (file, type) => `data:${type};base64,${readFileSync(root + file).toString("base64")}`;
const font = (family, file, more = "") =>
  `@font-face{font-family:"${family}";src:url(${data(`public/fonts/v1/${file}.woff2`, "font/woff2")});${more}}`;
const picture = (file, style, name = "") => `<img class="${name}" src="${data(`public/${file}.webp`, "image/webp")}" style="${style}">`;
const piece = (id, style) => picture(`pieces/${id}`, style);
const phone = (file, style) => picture(`screenshots/${file}-mobile`, style, "phone");
const badge = (mark, style) => `<span class="badge" style="${style}">${mark}</span>`;
/** The marks are drawn in components, so there is only one copy of each. */
const mark = (id) => `<svg viewBox="0 0 24 24"><path d="${read(`src/components/ui/${id}-mark.tsx`).match(/ d="([^"]+)"/)[1]}"/></svg>`;

const COMMANDS = ["git clone OUTFITNOISE", "cd OUTFITNOISE", "sh scripts/setup.sh", "docker compose up -d"];
/** What lies on the right side, on the ground of the app. */
const SCENES = {
  home: (l) =>
    piece("jacket", "left:655px;top:40px;width:270px;transform:rotate(-12deg)") +
    phone(`${l}/themes/noise-dark`, "left:822px;top:58px;width:266px") +
    piece("sneaker", "left:985px;top:430px;width:205px;transform:rotate(6deg)"),
  features: (l) =>
    phone(`${l}/item`, "left:945px;top:96px;width:240px;transform:rotate(6deg)") +
    phone(`${l}/closet`, "left:735px;top:52px;width:256px;transform:rotate(-4deg)"),
  themes: (l) =>
    phone(`${l}/themes/blush-light`, "left:705px;top:110px;width:215px;transform:rotate(-8deg)") +
    phone(`${l}/themes/earth-light`, "left:985px;top:110px;width:215px;transform:rotate(8deg)") +
    phone(`${l}/themes/noise-dark`, "left:834px;top:52px;width:238px"),
  selfHosting: () =>
    `<div class="terminal">${COMMANDS.map((c) => `<div><b>$</b> ${c}</div>`).join("")}</div>${piece("beanie", "left:985px;top:410px;width:190px;transform:rotate(10deg)")}`,
  community: () =>
    piece("tee", "left:770px;top:70px;width:400px;transform:rotate(6deg)") +
    badge(mark("discord"), "left:705px;top:395px;transform:rotate(-12deg);background:#ff3b30;color:#0b0b0b") +
    badge(mark("github"), "left:1010px;top:435px;transform:rotate(8deg);background:#0b0b0b;color:#f2f0eb"),
  faq: (l) =>
    phone(`${l}/rating`, "left:945px;top:96px;width:240px;transform:rotate(6deg)") +
    phone(`${l}/noise-ai`, "left:735px;top:52px;width:256px;transform:rotate(-4deg)"),
};
const STYLE = `<style>
  ${font("Exo 2", "exo-2-latin", "font-style:italic;font-weight:900")}${font("Anton", "anton-latin")}${font("JetBrains Mono", "jetbrains-mono-latin")}
  body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#0b0b0b;color:#f2f0eb}
  img,.badge{position:absolute}
  .ground{position:absolute;inset:0 0 0 680px;background:#d6d3cb}
  .logo{position:absolute;left:56px;top:56px;display:flex;align-items:center;gap:.35cap;font:italic 900 50px/1 "Exo 2";letter-spacing:-.016em}
  .mark{height:1.35cap;aspect-ratio:960/612;background:#ff3b30;mask:url(${data("public/branding/mark.svg", "image/svg+xml")}) center/contain no-repeat}
  .text{position:absolute;left:56px;bottom:50px;font:400 118px/1.06 Anton;text-transform:uppercase;white-space:nowrap}
  .text div:last-child{color:#ff3b30}
  .phone{border:7px solid #0b0b0b;border-radius:30px;box-shadow:0 24px 50px #0006}
  .badge{display:flex;width:150px;height:150px;align-items:center;justify-content:center;box-shadow:0 16px 36px #0004}
  .badge svg{width:92px;fill:currentColor}
  .terminal{position:absolute;left:722px;top:105px;width:376px;padding:36px 32px;background:#0b0b0b;font:24px/2 "JetBrains Mono";white-space:nowrap;box-shadow:0 24px 50px #0006}
  .terminal b{color:#ff3b30}
</style>`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of readdirSync(`${root}messages`)) {
  const locale = file.replace(".json", "");
  const { home, meta } = JSON.parse(read(`messages/${file}`));
  mkdirSync(`${root}public/social/${locale}`, { recursive: true });
  for (const [id, { lines = home.lines }] of Object.entries(meta.social)) {
    const text = lines.map((line) => `<div>${line}</div>`).join("");
    await page.setContent(`${STYLE}<div class="ground"></div>${SCENES[id](locale)}
      <div class="logo"><span class="mark"></span><span>OUTFITNOISE</span></div><div class="text">${text}</div>`);
    // The headline is as large as the dark side allows.
    await page.evaluate(async () => {
      await document.fonts.ready;
      const text = document.querySelector(".text");
      for (let size = 118; text.offsetWidth > 590; size -= 2) text.style.fontSize = `${size}px`;
    });
    const path = `${root}public/social/${locale}/${id}.jpg`;
    await page.screenshot({ path, type: "jpeg", quality: 88 });
    const { size } = statSync(path);
    console.log(`${locale}/${id}.jpg ${Math.round(size / 1000)} kB`);
    if (size > MAX_BYTES) throw new Error(`${path} is larger than ${MAX_BYTES} bytes`);
  }
}
await browser.close();
