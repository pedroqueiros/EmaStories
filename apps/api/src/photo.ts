/** Accept only real JPEG data: the client re-encodes every photo, which also strips EXIF (NFR-2). */
export function isJpeg(bytes: Uint8Array): boolean {
  return bytes.length > 4 && bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
}
