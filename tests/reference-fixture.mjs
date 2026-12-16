import sharp from 'sharp'

const bytes = await sharp({ create: { width: 480, height: 320, channels: 3, background: 'white' } })
  .composite(
    [0, 1, 2, 3, 4, 5].map((i) => ({
      input: {
        create: {
          width: 130,
          height: 120,
          channels: 3,
          background: ['#126ba8', '#6fb4f2', '#398178'][i % 3],
        },
      },
      left: (i % 3) * 150 + 20,
      top: i < 3 ? 24 : 176,
    })),
  )
  .png()
  .toBuffer()
export const ref = { name: 'synthetic-private-input.png', mimeType: 'image/png', buffer: bytes }
