import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index";
import { influenciadores as tabela } from "../../db/influenciadoresSchema";

const numero = z.number().int().min(0);
const dados = z.object({
  nome: z.string().trim().min(1),
  arroba: z.string().trim().toLowerCase().transform((a) => a.replace(/^@/, "")).pipe(z.string().min(1)),
  seguidores: numero,
  status: z.enum(tabela.status.enumValues),
  tipo_parceria: z.enum(tabela.tipo_parceria.enumValues).nullable(),
  valor_centavos: numero.nullable(),
  cupom: z.string().trim().toUpperCase().nullable(),
  seguidores_ganhos: numero,
  vendas: numero,
  observacoes: z.string().nullable(),
});
const id = z.object({ id: z.coerce.number().int().positive() });

export const influenciadoresRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/", async () => db.select().from(tabela).orderBy(asc(tabela.nome)));

  app.post("/", { schema: { body: dados } }, async (req, reply) => {
    const [novo] = await db.insert(tabela).values(req.body).returning();
    return reply.code(201).send(novo);
  });

  app.put("/:id", { schema: { params: id, body: dados } }, async (req, reply) => {
    const [item] = await db.update(tabela).set(req.body).where(eq(tabela.id, req.params.id)).returning();
    if (!item) return reply.code(404).send({ erro: "Influenciador não encontrado" });
    return item;
  });
};
