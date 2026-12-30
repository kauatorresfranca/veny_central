import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index";
import { tarefas } from "../../db/tarefas";

const dados = z.object({
  titulo: z.string().trim().min(1),
  descricao: z.string().nullable(),
  responsavel: z.string().trim().nullable(),
  prioridade: z.enum(tarefas.prioridade.enumValues),
  status: z.enum(tarefas.status.enumValues),
  prazo: z.iso.date().nullable(),
});
const hoje = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Maceio" }).format(new Date());
// só na criação: tarefa nova não nasce atrasada
const nova = dados.refine((t) => !t.prazo || t.prazo >= hoje(), {
  path: ["prazo"], message: "O prazo não pode ser no passado",
});
const id = z.object({ id: z.coerce.number().int().positive() });
const naoAchou = { erro: "Tarefa não encontrada" };

export const tarefasRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/", async () => db.select().from(tarefas).orderBy(asc(tarefas.prazo), asc(tarefas.id)));

  app.post("/", { schema: { body: nova } }, async (req, reply) => {
    const [t] = await db.insert(tarefas).values(req.body).returning();
    return reply.code(201).send(t);
  });

  app.put("/:id", { schema: { params: id, body: dados } }, async (req, reply) => {
    const [t] = await db.update(tarefas).set(req.body).where(eq(tarefas.id, req.params.id)).returning();
    return t ?? reply.code(404).send(naoAchou);
  });

  app.patch("/:id/status", { schema: { params: id, body: dados.pick({ status: true }) } }, async (req, reply) => {
    const [t] = await db.update(tarefas).set(req.body).where(eq(tarefas.id, req.params.id)).returning();
    return t ?? reply.code(404).send(naoAchou);
  });

  app.delete("/:id", { schema: { params: id } }, async (req, reply) => {
    const [t] = await db.delete(tarefas).where(eq(tarefas.id, req.params.id)).returning();
    if (!t) return reply.code(404).send(naoAchou);
    return reply.code(204).send();
  });
};
