import type { NextConfig } from "next";

// Tüm cevaplara eklenen güvenlik başlıkları.
const securityHeaders = [
  // Site başka bir sayfanın içine (iframe) gömülemez: gizlice tıklatma (clickjacking) engellenir.
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
  { key: "X-Frame-Options", value: "DENY" }, // aynı kuralın eski tarayıcılar için hali
  // Tarayıcı dosya türünü tahmin etmeye çalışmasın.
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Dış bağlantıya tıklanınca yalnızca site adresi gider, sayfa yolu gitmez.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
