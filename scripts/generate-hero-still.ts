import sharp from "sharp"

import { drawHorizon } from "../lib/motion"

const sizes = { desktop: [360, 220], phone: [295, 180] } as const

const firstFrame = 6

for (const [name, [width, height]] of Object.entries(sizes)) {
  for (const mode of ["day", "night"] as const) {
    const image = { width, height, data: new Uint8ClampedArray(width * height * 4) } as ImageData
    drawHorizon(image, firstFrame, mode, false)
    const file = `public/landing/hero-${mode}-${name}.png`
    await sharp(Buffer.from(image.data.buffer), { raw: { width, height, channels: 4 } })
      .png({ palette: true, compressionLevel: 9 })
      .toFile(file)
    console.log(file)
  }
}
