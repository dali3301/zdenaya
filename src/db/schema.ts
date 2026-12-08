// Veritabanı tablolarının tanımı. Değişince: npm run db:generate, sonra npm run db:migrate
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  doublePrecision,
  index,
  integer,
  pgTable,
  smallint,
  text,
  timestamp,
  uniqueIndex,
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

// Özel günler. Gerçek tarihler yalnızca veritabanında durur; koda ve git'e yazılmaz.
export const specialDays = pgTable(
  "special_days",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    title: text("title").notNull(),
    month: smallint("month").notNull(),
    day: smallint("day").notNull(),
    // Yaş ya da kaçıncı yıl hesabı için. Tek seferlik günlerde zorunlu.
    startYear: smallint("start_year"),
    kind: text("kind", { enum: ["anniversary", "birthday", "special"] }).notNull(),
    // Yalnızca doğum günlerinde: "... yaşına girdi" cümlesindeki ad.
    person: text("person"),
    isYearly: boolean("is_yearly").notNull().default(true),
    // Birlikte geçen gün sayacının başlangıcı; en fazla bir kayıt olabilir.
    isRelationshipStart: boolean("is_relationship_start").notNull().default(false),
    createdBy: smallint("created_by"),
    createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [
    check("special_days_month_check", sql`${table.month} between 1 and 12`),
    check("special_days_day_check", sql`${table.day} between 1 and 31`),
    check("special_days_kind_check", sql`${table.kind} in ('anniversary', 'birthday', 'special')`),
    check("special_days_year_check", sql`${table.isYearly} or ${table.startYear} is not null`),
    uniqueIndex("special_days_start_idx").on(table.isRelationshipStart).where(sql`${table.isRelationshipStart}`),
  ],
);

export const loginAttempts = pgTable("login_attempts", {
  // IP adresinin kendisi değil, özeti saklanır.
  key: text("key").primaryKey(),
  count: integer("count").notNull(),
  resetAt: timestamp("reset_at", { withTimezone: true }).notNull(),
});
