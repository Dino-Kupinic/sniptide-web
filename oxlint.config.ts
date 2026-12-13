import cloudflare from "@cloudflare/oxlint-config"
import { defineConfig } from "oxlint"

export default defineConfig({
  extends: [cloudflare],
  env: cloudflare.env,
  globals: {
    Bun: "readonly",
  },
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
    // Type-checking runs separately after `next typegen` via `bun run typecheck`.
    typeCheck: false,
  },
  rules: {
    // Codebase conventions differ from @nkzw/oxlint-config stylistic defaults.
    "@nkzw/no-instanceof": "off",
    curly: "off",
    "import/consistent-type-specifier-style": "off",
    "import/no-namespace": "off",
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
      // Allow async event handlers on JSX attributes (errors are handled inside each handler).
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
      // Smoke-test script asserting arbitrary JSON payloads from discovery endpoints.
      files: ["scripts/check-agent-discovery.ts"],
      rules: {
        "typescript/no-unsafe-argument": "off",
        "typescript/no-unsafe-assignment": "off",
        "typescript/no-unsafe-call": "off",
        "typescript/no-unsafe-member-access": "off",
      },
    },
    {
      // Match @cloudflare/oxlint-config test relaxations for mock calls in Bun tests.
      files: ["**/*.test.{ts,tsx}"],
      rules: {
        "typescript/no-unsafe-call": "off",
      },
    },
  ],
})
