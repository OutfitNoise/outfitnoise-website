// Draws public/branding/social-<language>.png (1200 x 630) with the logo, the fonts and the clothes of the app.
// Run "pnpm social-images" after a change of the slogan or the logo, and commit the pictures.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";

const root = fileURLToPath(new URL("../", import.meta.url));
const data = (file, type) => `data:${type};base64,${readFileSync(root + file).toString("base64")}`;
const font = (family, file, more) =>
  `@font-face{font-family:"${family}";src:url(${data(`public/fonts/v1/${file}.woff2`, "font/woff2")});${more}}`;
const piece = (id, style) => `<img src="${data(`public/pieces/${id}.webp`, "image/webp")}" style="position:absolute;${style}">`;

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const file of readdirSync(`${root}messages`)) {
  const { home } = JSON.parse(readFileSync(`${root}messages/${file}`, "utf8"));
  const lines = home.lines.map((line, i) => `<div${i === 2 ? ' style="color:#ff3b30"' : ""}>${line}</div>`).join("");
  await page.setContent(`<style>
    ${font("Exo 2", "exo-2-latin", "font-style:italic;font-weight:900")}${font("Anton", "anton-latin", "")}
    body{margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:#0b0b0b;color:#f2f0eb}
    .ground{position:absolute;inset:0 0 0 720px;background:#d6d3cb}
    .logo{position:absolute;left:64px;top:60px;display:flex;align-items:center;gap:.35cap;font:italic 900 52px/1 "Exo 2";letter-spacing:-.016em}
    .mark{height:1.35cap;aspect-ratio:960/612;background:#ff3b30;mask:url(${data("public/branding/mark.svg", "image/svg+xml")}) center/contain no-repeat}
    .text{position:absolute;left:64px;bottom:52px;font:400 112px/1.06 Anton;text-transform:uppercase;white-space:nowrap}
  </style><div class="ground"></div>
  ${piece("cargo", "left:970px;top:70px;width:200px")}${piece("jacket", "left:738px;top:52px;width:270px")}${piece("sneaker", "left:760px;top:420px;width:200px")}
  <div class="logo"><span class="mark"></span><span>OUTFITNOISE</span></div><div class="text">${lines}</div>`);
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: `${root}public/branding/social-${file.replace(".json", "")}.png` });
}
await browser.close();
