// Veritabanı tablolarının tanımı. Değişince: npm run db:generate, sonra npm run db:migrate
import {
  doublePrecision,
  index,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

export const photos = pgTable(
  "photos",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // Dosyanın kendisi Blob'da; burada yalnızca yolu durur.
    blobPath: text("blob_path").notNull().unique(),
    thumbPath: text("thumb_path").notNull(),
    width: integer("width").notNull(),
    height: integer("height").notNull(),
    takenAt: timestamp("taken_at", { withTimezone: true }),
    country: text("country"),
    city: text("city"),
    latitude: doublePrecision("latitude"),
    longitude: doublePrecision("longitude"),
    note: text("note"),
    // 1 ya da 2: .env dosyasındaki USER1 / USER2
    noteBy: smallint("note_by"),
    uploadedBy: smallint("uploaded_by").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    index("photos_taken_at_idx").on(table.takenAt),
    index("photos_place_idx").on(table.country, table.city),
  ],
);

export const loginAttempts = pgTable("login_attempts", {
  // IP adresinin kendisi değil, özeti saklanır.
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});
