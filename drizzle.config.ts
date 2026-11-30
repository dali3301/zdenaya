// drizzle-kit ayarı: şemadan SQL üretir ve veritabanına uygular.
import { loadEnvConfig } from "@next/env";
import { defineConfig } from "drizzle-kit";

loadEnvConfig(process.cwd());

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  // Neon, tablo değişikliklerinde "-pooler" içermeyen doğrudan bağlantıyı öneriyor.
  dbCredentials: { url: (process.env.DATABASE_URL ?? "").replace("-pooler.", ".") },
});
