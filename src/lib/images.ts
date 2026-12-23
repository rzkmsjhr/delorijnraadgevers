/**
 * Photos in src/assets/images, looked up by the path the CMS stores. Going through
 * astro:assets gives every photo its width, height, srcset and a compressed format.
 */
import type { ImageMetadata } from 'astro';

const files = import.meta.glob<{ default: ImageMetadata }>('/src/assets/images/**/*.{jpg,jpeg,png,webp}', { eager: true });

export function findImage(path: string | null | undefined): ImageMetadata | undefined {
  if (!path) return undefined;
  const key = path.startsWith('/') ? path : `/${path}`;
  const image = files[key]?.default;
  if (!image) console.warn(`[images] ${path} does not exist in src/assets/images.`);
  return image;
}
