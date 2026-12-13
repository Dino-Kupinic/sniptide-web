import { expect, test } from "bun:test"

import { links } from "./links"
import { linkAttributes, menuItems, navMenus } from "./nav"

test("menu links open external sites in a new tab and keep crawlers off nofollow links", () => {
  expect(linkAttributes({})).toEqual({})
  expect(linkAttributes({ external: true })).toEqual({
    target: "_blank",
    rel: "noopener noreferrer",
  })
  expect(linkAttributes({ nofollow: true })).toEqual({ rel: "nofollow" })
})

test("the header's demo item tells crawlers not to follow it", () => {
  const demo = navMenus.flatMap(menuItems).find((item) => item.href === links.demo)
  expect(demo).toBeDefined()
  expect(linkAttributes(demo ?? {})).toEqual({ rel: "nofollow" })
})
