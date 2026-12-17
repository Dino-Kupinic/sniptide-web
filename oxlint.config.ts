import cloudflare from "@cloudflare/oxlint-config"
import outtrueRecommended from "outtrue/configs/recommended.json" with { type: "json" }
import { defineConfig, type OxlintConfig } from "oxlint"

const outtrue = outtrueRecommended as OxlintConfig

export default defineConfig({
  extends: [cloudflare, outtrue],
  env: cloudflare.env,
  globals: {
    Bun: "readonly",
  },
  settings: {
    outtrue: {
      alias: { "@/": "" },
    },
  },
  jsPlugins: [
    ...(cloudflare.jsPlugins ?? []),
    ...(outtrue.jsPlugins ?? []),
    {
      name: "local",
      specifier: "./scripts/oxlint-no-comments.mjs",
    },
  ],
  ignorePatterns: [
    ...(cloudflare.ignorePatterns ?? []),
    ".next/**",
    ".source/**",
    "assets/**",
    "benchmarks/**",
    "out/**",
  ],
  options: {
    ...cloudflare.options,
    typeCheck: false,
  },
  rules: {
    "@nkzw/no-instanceof": "off",
    curly: "off",
    "import/consistent-type-specifier-style": "off",
    "import/no-namespace": "off",
    "local/no-comments": "error",
    "no-empty": ["error", { allowEmptyCatch: true }],
    "outtrue/no-raw-values": "off",
    "outtrue/smart-punctuation": "off",
    "outtrue/text-contrast": ["warn", { level: "AA" }],
    "quality/no-array-filter-map": "off",
    "quality/no-conditional-empty-object-spread": "off",
    "quality/no-unsafe-dictionary-type": "off",
    "react/no-unescaped-entities": "off",
    "react/set-state-in-effect": "off",
    "typescript/array-type": "off",
    "typescript/no-unsafe-type-assertion": "off",
    "unicorn/consistent-function-scoping": "off",
    "unicorn/numeric-separators-style": "off",
    "unicorn/prefer-string-raw": "off",
    "unicorn/prefer-string-replace-all": "off",
  },
  overrides: [
    {
      files: ["**/*.tsx"],
      rules: {
        "typescript/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
      },
    },
    {
      files: ["scripts/**"],
      rules: {
        "no-console": "off",
      },
    },
    {
      files: ["scripts/check-agent-discovery.ts"],
      rules: {
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-call": "off",
        "typescript/no-unsafe-member-access": "off",
      },
    },
    {
      files: ["**/*.test.{ts,tsx}"],
      rules: {
        "typescript/no-unsafe-call": "off",
      },
    },
  ],
})
