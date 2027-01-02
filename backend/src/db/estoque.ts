import { integer, jsonb, pgTable, serial, text, timestamp, unique } from "drizzle-orm/pg-core";
import { clientes } from "./clientes"

export const produtos = pgTable("produtos", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull().unique(),
  categoria: text("categoria").notNull(),
  // insumo = embalagem, panfleto etc. (não é vendido)
  tipo: text("tipo", { enum: ["produto", "insumo"] }).notNull(),
});

export const variantes = pgTable("variantes", {
  id: serial("id").primaryKey(),
  produto_id: integer("produto_id").notNull().references(() => produtos.id),
  // livre: {"Cor": "Preta", "Tamanho": "M"}
  opcoes: jsonb("opcoes").$type<Record<string, string>>().notNull(),
  quantidade: integer("quantidade").notNull().default(0),
  minimo: integer("minimo").notNull().default(0),
  por_pedido: integer("por_pedido").notNull().default(0),
}, (t) => [unique().on(t.produto_id, t.opcoes)]);

export const pedidos = pgTable("pedidos", {
  id: serial("id").primaryKey(),
  cliente_id: integer("cliente_id").references(() => clientes.id),
  cliente: text("cliente").notNull(),
  status: text("status", { enum: ["novo", "enviado", "cancelado"] }).notNull().default("novo"),
  criado_em: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});

export const movimentacoes = pgTable("movimentacoes", {
  id: serial("id").primaryKey(),
  variante_id: integer("variante_id").notNull().references(() => variantes.id),
  pedido_id: integer("pedido_id").references(() => pedidos.id),
  quantidade: integer("quantidade").notNull(),
  criado_em: timestamp("criado_em", { withTimezone: true }).notNull().defaultNow(),
});
