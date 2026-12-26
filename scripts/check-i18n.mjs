// Every language needs the same keys, the same placeholders and no empty text. English is the source.
import { readdirSync, readFileSync } from "node:fs";

const read = (file) => JSON.parse(readFileSync(new URL(`../messages/${file}`, import.meta.url), "utf8"));
const flat = (value, path = "") =>
  typeof value === "object" ? Object.entries(value).flatMap(([key, v]) => flat(v, path ? `${path}.${key}` : key)) : [[path, value]];
const places = (text) =>
  [...text.matchAll(/\{(\w+)/g)]
    .map((m) => m[1])
    .sort()
    .join();

const files = readdirSync(new URL("../messages", import.meta.url)).filter((f) => f.endsWith(".json"));
const source = new Map(flat(read("en.json")));
const problems = [];
for (const file of files) {
  const texts = new Map(flat(read(file)));
  for (const [key, text] of texts) {
    if (!source.has(key)) problems.push(`${file}: ${key} does not exist in en.json`);
    else if (typeof text !== "string" || !text.trim()) problems.push(`${file}: ${key} is empty`);
    else if (places(text) !== places(source.get(key))) problems.push(`${file}: ${key} has other placeholders than en.json`);
  }
  for (const key of source.keys()) if (!texts.has(key)) problems.push(`${file}: ${key} is missing`);
}
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${files.length} languages, ${source.size} texts each: complete`);
