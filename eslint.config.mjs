import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    files: ["src/**/*.tsx"],
    // Every visible text comes from messages/. Only the brand name and signs without a language may stand in the code.
    rules: { "react/jsx-no-literals": ["error", { noStrings: false, allowedStrings: ["OUTFITNOISE", "Aa", "/", "·", "+", "→"] }] },
  },
  globalIgnores([".next/**", "playwright-report/**", "test-results/**", "next-env.d.ts"]),
]);
