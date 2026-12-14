import { afterEach, describe, expect, test } from "bun:test"

import { GET } from "@/app/.well-known/http-message-signatures-directory/route"

import { parseWebBotAuthKeys, type PublicEd25519Jwk } from "./web-bot-auth"

const sampleKey: PublicEd25519Jwk = {
  kty: "OKP",
  crv: "Ed25519",
  x: "11qYAYKxCrfVS_7TyWQHOg7hcvPapiMlrwIaaPcHURo",
  kid: "sniptide-bot-2026-01",
  use: "sig",
  alg: "EdDSA",
  nbf: 1767225600,
  exp: 1798761600,
}

describe("Web Bot Auth directory", () => {
  const original = process.env.WEB_BOT_AUTH_KEYS

  afterEach(() => {
    if (original === undefined) delete process.env.WEB_BOT_AUTH_KEYS
    else process.env.WEB_BOT_AUTH_KEYS = original
  })

  test("returns 404 when WEB_BOT_AUTH_KEYS is unset", () => {
    delete process.env.WEB_BOT_AUTH_KEYS
    const response = GET()
    expect(response.status).toBe(404)
  })

  test("serves validated Ed25519 JWKs when configured", async () => {
    process.env.WEB_BOT_AUTH_KEYS = JSON.stringify([sampleKey])
    const response = GET()
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toContain(
      "application/http-message-signatures-directory+json",
    )
    expect(await response.json()).toEqual({ keys: [sampleKey] })
  })

  test("accepts a wrapped keys object", () => {
    expect(parseWebBotAuthKeys(JSON.stringify({ keys: [sampleKey] }))).toEqual([sampleKey])
  })

  test("rejects private keys, non-Ed25519 keys, and inverted validity windows", () => {
    expect(
      parseWebBotAuthKeys(JSON.stringify([{ ...sampleKey, d: "secret-private-key" }])),
    ).toBeNull()
    expect(parseWebBotAuthKeys(JSON.stringify([{ ...sampleKey, crv: "Ed448" }]))).toBeNull()
    expect(parseWebBotAuthKeys(JSON.stringify([{ ...sampleKey, exp: sampleKey.nbf }]))).toBeNull()
    expect(parseWebBotAuthKeys("not json")).toBeNull()
  })
})
