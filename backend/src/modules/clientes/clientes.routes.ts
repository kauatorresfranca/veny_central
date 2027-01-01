import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { asc, eq, getTableColumns, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index";
import { clientes } from "../../db/clientes";
import { pedidos } from "../../db/estoque";

const dados = z.object({
  nome: z.string().trim().min(1),
  telefone: z.string().trim().nullable(),
  cidade: z.string().trim().nullable(),
});
const id = z.object({ id: z.coerce.number().int().positive() });

export const clientesRoutes: FastifyPluginAsyncZod = async (app) => {
  // cada cliente com o total de pedidos não cancelados
  app.get("/", async () =>
    db.select({
      ...getTableColumns(clientes),
      pedidos: sql<number>`count(${pedidos.id})`.mapWith(Number),
    }).from(clientes)
      .leftJoin(pedidos, sql`${pedidos.cliente_id} = ${clientes.id} AND ${pedidos.status} <> 'cancelado'`)
      .groupBy(clientes.id)
      .orderBy(asc(clientes.nome)));

  app.post("/", { schema: { body: dados } }, async (req, reply) => {
    const [c] = await db.insert(clientes).values(req.body).returning();
    return reply.code(201).send(c);
  });

  app.put("/:id", { schema: { params: id, body: dados } }, async (req, reply) => {
    const [c] = await db.update(clientes).set(req.body).where(eq(clientes.id, req.params.id)).returning();
    return c ?? reply.code(404).send({ erro: "Cliente não encontrado" });
  });
};
