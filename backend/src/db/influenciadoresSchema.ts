import { sql } from "drizzle-orm";
import { check, integer, pgTable, serial, text } from "drizzle-orm/pg-core";

export const influenciadores = pgTable("influenciadores", {
  id: serial("id").primaryKey(),
  nome: text("nome").notNull(),
  arroba: text("arroba").notNull().unique(),
  seguidores: integer("seguidores").notNull().default(0),
  status: text("status", { enum: ["ideia", "aprovado", "proximo_envio", "parceria_ativa", "descartado"] })
    .notNull().default("ideia"),
  tipo_parceria: text("tipo_parceria", { enum: ["envio_peca", "permuta", "valor_fixo", "comissao"] }),
  valor_centavos: integer("valor_centavos"),
  cupom: text("cupom"),
  // resultados alimentados à mão por enquanto
  seguidores_ganhos: integer("seguidores_ganhos").notNull().default(0),
  vendas: integer("vendas").notNull().default(0),
  observacoes: text("observacoes"),
}, (t) => [
  check("status_valido", sql`${t.status} IN ('ideia','aprovado','proximo_envio','parceria_ativa','descartado')`),
  check("tipo_valido", sql`${t.tipo_parceria} IN ('envio_peca','permuta','valor_fixo','comissao')`),
  check("tipo_obrigatorio", sql`${t.status} NOT IN ('proximo_envio','parceria_ativa') OR ${t.tipo_parceria} IS NOT NULL`),
]);
