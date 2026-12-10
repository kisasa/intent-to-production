/**
 * Shrinks an image Claude could not see at full size anyway. The API
 * downscales any image past the model's native resolution before the model
 * looks at it, so a copy at that resolution loses nothing Claude would have
 * seen. A large image therefore reaches Claude as an image rather than being
 * moved to the sandbox for its size.
 *
 * Observed 2026-12-10: a designer learned to save every capture at "the
 * smallest readable PNG size", because full-size captures in an evidence set
 * of more than 20 images went to the sandbox, where Claude can open a file but
 * never sees it.
 */

import sharp from "sharp";
import type { ImageDimensions } from "./attachment-classifier.js";

// Activations share one small process, so no decoded pixels are kept between
// calls and one image is worked at a time.
sharp.cache(false);
sharp.concurrency(1);

export interface FittedImage {
  bytes: Buffer;
  // The size of the image as it will be sent.
  dimensions: ImageDimensions;
  // The original size, when the image was shrunk; null when it was sent as is.
  resizedFrom: ImageDimensions | null;
}

// GIF is left as is: shrinking an animated one takes every frame through the
// encoder, and a GIF large enough to matter has not been seen in evidence.
const SHRINKABLE_TYPES = ["image/png", "image/jpeg", "image/webp"];

/**
 * The image as it should be sent: unchanged when its long edge is within
 * maxLongEdge, otherwise shrunk to fit, keeping its format and aspect ratio.
 * Null when the image can't be read, so the caller sends it unchanged and the
 * budget treats it as of unknown size.
 */
export async function fitImage(bytes: Buffer, mime: string, maxLongEdge: number): Promise<FittedImage | null> {
  if (!SHRINKABLE_TYPES.includes(mime)) return null;
  try {
    const meta = await sharp(bytes).metadata();
    if (!meta.width || !meta.height) return null;
    // A JPEG's orientation tag can swap its sides; the long edge is the same
    // either way, and the shrunk copy is written already turned upright.
    const original: ImageDimensions = (meta.orientation ?? 1) >= 5
      ? { width: meta.height, height: meta.width }
      : { width: meta.width, height: meta.height };
    if (Math.max(original.width, original.height) <= maxLongEdge) {
      return { bytes: bytes, dimensions: original, resizedFrom: null };
    }
    let pipeline = sharp(bytes)
      .rotate()
      .resize({ width: maxLongEdge, height: maxLongEdge, fit: "inside", withoutEnlargement: true });
    pipeline =
      mime === "image/png"
        ? pipeline.png({ compressionLevel: 9 })
        : mime === "image/jpeg"
          ? pipeline.jpeg({ quality: 90 })
          : pipeline.webp({ quality: 90 });
    const { data, info } = await pipeline.toBuffer({ resolveWithObject: true });
    return { bytes: data, dimensions: { width: info.width, height: info.height }, resizedFrom: original };
  } catch {
    return null;
  }
}
