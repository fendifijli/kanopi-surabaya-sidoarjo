const FALLBACKS: Record<string, string> = {
  "hero-rumah-senja.webp": "/site-images/hero.jpg",
  "hero-rumah-senja-mobile.webp": "/site-images/hero.jpg",
  "layanan-besi-minimalis.webp": "/site-images/steel-canopy.png",
  "layanan-kaca.webp": "/site-images/glass-canopy.jpg",
  "layanan-alderon.webp": "/site-images/roof-materials.png",
  "layanan-polycarbonate.webp": "/site-images/polycarbonate.png",
  "layanan-carport.webp": "/site-images/carport.jpg",
  "layanan-komersial.webp": "/site-images/commercial.jpg",
  "kolom-v-1.webp": "/site-images/steel-canopy.png",
  "deret-merah-1.webp": "/site-images/portfolio-home4.jpg",
  "kayu-gerbang-1.webp": "/site-images/portfolio-home1.jpg",
  "krem-1.webp": "/site-images/portfolio-premium.png",
  "sudut-putih-1.webp": "/site-images/portfolio-home4.jpg",
  "grid-hitam-1.webp": "/site-images/steel-canopy.png",
  "balkon-1.webp": "/site-images/portfolio-balcony.jpg",
  "teras-pagar-1.webp": "/site-images/portfolio-home1.jpg",
  "grid-terang-1.webp": "/site-images/portfolio-premium.png",
  "sesudah.webp": "/site-images/portfolio-premium.png",
  "sebelum.webp": "/site-images/hero.jpg",
};

const DEFAULT_FALLBACK = "/site-images/hero.jpg";

export function fallbackImageForAssetUrl(src: string): string | undefined {
  const url = new URL(src, "http://localhost");
  if (!url.pathname.startsWith("/__l5e/assets-v1/")) return undefined;
  const fileName = decodeURIComponent(url.pathname.split("/").at(-1) ?? "");
  return FALLBACKS[fileName] ?? DEFAULT_FALLBACK;
}
