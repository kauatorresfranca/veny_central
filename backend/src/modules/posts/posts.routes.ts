import type { FastifyInstance } from "fastify";
import { and, asc, eq, getTableColumns, gte, lt, sql } from "drizzle-orm";
import { db } from "../../db/index";
import { posts } from "../../db/schema";

const colunas = {
  ...getTableColumns(posts),
  situacao: sql<string>`CASE
    WHEN ${posts.etapa} = 'publicado' THEN 'publicado'
    WHEN ${posts.etapa} = 'pronto' THEN 'pronto'
    WHEN ${posts.prazo} < CURRENT_DATE THEN 'atrasado'
    WHEN ${posts.prazo} - CURRENT_DATE <= 2 THEN 'atencao'
    ELSE 'com_folga' END`,
};

const texto = { type: "string" };
const data = { type: "string", format: "date" };

const criar = {
  body: {
    type: "object",
    required: ["titulo", "formato", "midia", "data_publicacao", "prazo"],
    properties: {
      titulo: texto, formato: texto, midia: texto,
      data_publicacao: data, prazo: data,
    },
  },
};

const listar = {
  querystring: {
    type: "object",
    required: ["mes"],
    properties: { mes: { type: "string", pattern: "^\\d{4}-(0[1-9]|1[0-2])$" } },
  },
};

const mudarEtapa = {
  params: { type: "object", properties: { id: { type: "integer" } } },
  body: { type: "object", required: ["etapa"], properties: { etapa: texto } },
};

export async function postsRoutes(app: FastifyInstance) {
  app.post<{ Body: typeof posts.$inferInsert }>("/", { schema: criar }, async (req, reply) => {
    const { titulo, formato, midia, data_publicacao, prazo } = req.body;
    const [novo] = await db.insert(posts)
      .values({ titulo, formato, midia, data_publicacao, prazo })
      .returning(colunas);
    return reply.code(201).send(novo);
  });

  app.get<{ Querystring: { mes: string } }>("/", { schema: listar }, async (req) => {
    const inicio = `${req.query.mes}-01`;
    return db.select(colunas).from(posts)
      .where(and(
        gte(posts.data_publicacao, inicio),
        lt(posts.data_publicacao, sql`${inicio}::date + INTERVAL '1 month'`),
      ))
      .orderBy(asc(posts.data_publicacao));
  });

  app.patch<{ Params: { id: number }; Body: { etapa: typeof posts.$inferSelect.etapa } }>(
    "/:id/etapa", { schema: mudarEtapa }, async (req, reply) => {
      const [post] = await db.update(posts)
        .set({ etapa: req.body.etapa })
        .where(eq(posts.id, req.params.id))
        .returning(colunas);
      if (!post) return reply.code(404).send({ erro: "Post não encontrado" });
      return post;
    }
  );
}