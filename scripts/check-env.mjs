// The code, .env.example and docs/configuration.md must name the same variables, and .env.example must contain no secrets.
import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const read = (file) => readFileSync(root + file, "utf8");
const NAME = /\b(?:NEXT_PUBLIC|SMTP|CONTACT)_[A-Z_]*[A-Z]\b/g;
const names = (text) => new Set(text.match(NAME));

const code = names(
  readdirSync(`${root}src`, { recursive: true })
    .filter((f) => /\.tsx?$/.test(f))
    .map((f) => read(`src/${f}`))
    .join("\n"),
);
const example = read(".env.example");
const lines = new Map([...example.matchAll(/^([A-Z_]+)=(.*)$/gm)].map((m) => [m[1], m[2]]));
const docs = names(read("docs/configuration.md"));

const problems = [];
for (const name of code) {
  if (!lines.has(name)) problems.push(`${name} is missing in .env.example`);
  if (!docs.has(name)) problems.push(`${name} is missing in docs/configuration.md`);
}
for (const name of lines.keys()) if (!code.has(name)) problems.push(`${name} is in .env.example, but nothing uses it`);
for (const name of ["SMTP_USER", "SMTP_PASSWORD", "SMTP_HOST", "CONTACT_RECIPIENT"])
  if (lines.get(name)) problems.push(`${name} must be empty in .env.example`);
if ([...code].some((name) => /^NEXT_PUBLIC_.*(SMTP|PASSWORD|SECRET|RECIPIENT)/.test(name)))
  problems.push("A secret must not be a NEXT_PUBLIC variable");
if (problems.length) {
  console.error(problems.join("\n"));
  process.exit(1);
}
console.log(`${code.size} variables: code, example and documentation agree`);
