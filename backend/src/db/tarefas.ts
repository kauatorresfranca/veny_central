import { sql } from "drizzle-orm";
import { check, date, pgTable, serial, text } from "drizzle-orm/pg-core";

export const tarefas = pgTable("tarefas", {
  id: serial("id").primaryKey(),
  titulo: text("titulo").notNull(),
  descricao: text("descricao"),
  responsavel: text("responsavel"),
  prioridade: text("prioridade", { enum: ["baixa", "media", "alta"] }).notNull().default("media"),
  status: text("status", { enum: ["a_fazer", "fazendo", "concluida"] }).notNull().default("a_fazer"),
  prazo: date("prazo"),
}, (t) => [
  check("prioridade_valida", sql`${t.prioridade} IN ('baixa','media','alta')`),
  check("status_tarefa_valido", sql`${t.status} IN ('a_fazer','fazendo','concluida')`),
]);
