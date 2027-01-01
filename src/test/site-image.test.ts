import { describe, expect, it } from "vitest";

import { fallbackImageForAssetUrl } from "@/lib/site-image-fallback";

describe("local image fallbacks", () => {
  it("uses a matching local photo when a Lovable asset URL fails", () => {
    expect(
      fallbackImageForAssetUrl("http://localhost:8080/__l5e/assets-v1/example/layanan-kaca.webp"),
    ).toBe("/site-images/glass-canopy.jpg");
  });

  it("leaves non-Lovable image URLs unchanged", () => {
    expect(fallbackImageForAssetUrl("https://example.com/photo.webp")).toBeUndefined();
  });
});
