import sharp from "sharp";
import { describe, expect, it } from "vitest";
import { fitImage } from "./image-fit.js";

function solid(width: number, height: number, format: "png" | "jpeg" | "webp"): Promise<Buffer> {
  return sharp({ create: { width: width, height: height, channels: 3, background: { r: 40, g: 120, b: 200 } } })
    .toFormat(format)
    .toBuffer();
}

describe("fitImage", () => {
  it("sends an image within the long edge as it is", async () => {
    const bytes = await solid(1358, 896, "png");
    const fitted = await fitImage(bytes, "image/png", 2576);
    expect(fitted?.bytes).toBe(bytes);
    expect(fitted?.dimensions).toEqual({ width: 1358, height: 896 });
    expect(fitted?.resizedFrom).toBeNull();
  });

  it("shrinks a wide capture to the long edge, keeping its shape and format", async () => {
    const fitted = await fitImage(await solid(5152, 2898, "png"), "image/png", 2576);
    expect(fitted?.dimensions).toEqual({ width: 2576, height: 1449 });
    expect(fitted?.resizedFrom).toEqual({ width: 5152, height: 2898 });
    expect((await sharp(fitted?.bytes).metadata()).format).toBe("png");
  });

  it("shrinks a tall page by its height", async () => {
    const fitted = await fitImage(await solid(1440, 9000, "jpeg"), "image/jpeg", 2576);
    expect(fitted?.dimensions.height).toBe(2576);
    expect(fitted?.dimensions.width).toBe(412);
    expect((await sharp(fitted?.bytes).metadata()).format).toBe("jpeg");
  });

  it("turns a rotated JPEG upright, measuring it as it is shown", async () => {
    const rotated = await sharp(await solid(4000, 3000, "jpeg"))
      .withMetadata({ orientation: 6 })
      .jpeg()
      .toBuffer();
    const fitted = await fitImage(rotated, "image/jpeg", 2576);
    expect(fitted?.resizedFrom).toEqual({ width: 3000, height: 4000 });
    expect(fitted?.dimensions).toEqual({ width: 1932, height: 2576 });
  });

  it("shrinks WebP", async () => {
    const fitted = await fitImage(await solid(3000, 3000, "webp"), "image/webp", 2576);
    expect(fitted?.dimensions).toEqual({ width: 2576, height: 2576 });
    expect((await sharp(fitted?.bytes).metadata()).format).toBe("webp");
  });

  it("leaves GIF and unreadable bytes to the caller", async () => {
    expect(await fitImage(await solid(4000, 4000, "png"), "image/gif", 2576)).toBeNull();
    expect(await fitImage(Buffer.from("not an image"), "image/png", 2576)).toBeNull();
  });
});
