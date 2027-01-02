import { sql } from "drizzle-orm";
import { check, date, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

export const posts = pgTable("posts", {
  id: serial("id").primaryKey(),
  titulo: text("titulo").notNull(),
  formato: text("formato", { enum: ["reels", "post", "stories", "comunidade"] }).notNull(),
  midia: text("midia", { enum: ["foto", "video"] }).notNull(),
  etapa: text("etapa", { enum: ["a_fazer", "gerando_imagens", "gerando_video", "edicao", "pronto", "publicado"] })
    .notNull().default("a_fazer"),
  data_publicacao: date("data_publicacao").notNull(),
  prazo: date("prazo").notNull(),
  // vazio = ativo; com data = arquivado (e quando)
  arquivado_em: timestamp("arquivado_em", { withTimezone: true }),
}, (t) => [
  check("formato_valido", sql`${t.formato} IN ('reels','post','stories','comunidade')`),
  check("midia_valida", sql`${t.midia} IN ('foto','video')`),
  check("etapa_valida", sql`${t.etapa} IN ('a_fazer','gerando_imagens','gerando_video','edicao','pronto','publicado')`),
  check("prazo_antes", sql`${t.prazo} <= ${t.data_publicacao}`),
  check("etapa_video", sql`${t.midia} = 'video' OR ${t.etapa} <> 'gerando_video'`),
  check("reels_video", sql`${t.formato} <> 'reels' OR ${t.midia} = 'video'`),
]);

export * from "./influenciadoresSchema";
export * from "./tarefas";
export * from "./estoque";
export * from "./clientes";