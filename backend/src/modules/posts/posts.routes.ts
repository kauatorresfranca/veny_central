import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { and, asc, eq, getTableColumns, gte, isNotNull, isNull, lt, sql, desc } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index";
import { posts } from "../../db/schema";
import { criarPostNovo, listarPosts, idPost, mudarEtapa, mudarArquivado, postResposta, erro } from "./posts.schema";

const colunas = {
  ...getTableColumns(posts),
  situacao: sql<"publicado" | "pronto" | "atrasado" | "atencao" | "com_folga">`CASE
    WHEN ${posts.etapa} = 'publicado' THEN 'publicado'
    WHEN ${posts.etapa} = 'pronto' THEN 'pronto'
    WHEN ${posts.prazo} < CURRENT_DATE THEN 'atrasado'
    WHEN ${posts.prazo} - CURRENT_DATE <= 2 THEN 'atencao'
    ELSE 'com_folga' END`,
};

export const postsRoutes: FastifyPluginAsyncZod = async (app) => {
  app.post("/", { schema: { body: criarPostNovo, response: { 201: postResposta } } },
    async (req, reply) => {
      const [novo] = await db.insert(posts).values(req.body).returning(colunas);
      return reply.code(201).send(novo);
    });

  app.get("/", { schema: { querystring: listarPosts, response: { 200: z.array(postResposta) } } },
    async (req) => {
      const inicio = `${req.query.mes}-01`;
      return db.select(colunas).from(posts)
        .where(and(
          isNull(posts.arquivado_em),
          gte(posts.data_publicacao, inicio),
          lt(posts.data_publicacao, sql`${inicio}::date + INTERVAL '1 month'`),
        ))
        .orderBy(asc(posts.data_publicacao));
    });

  app.patch("/:id/etapa",
    { schema: { params: idPost, body: mudarEtapa, response: { 200: postResposta, 404: erro } } },
    async (req, reply) => {
      const [post] = await db.update(posts).set(req.body)
        .where(eq(posts.id, req.params.id)).returning(colunas);
      if (!post) return reply.code(404).send({ erro: "Post não encontrado" });
      return reply.send(post);
    });

  app.patch("/:id/arquivado",
    { schema: { params: idPost, body: mudarArquivado, response: { 200: postResposta, 404: erro } } },
    async (req, reply) => {
      const [post] = await db.update(posts)
        .set({ arquivado_em: req.body.arquivado ? new Date() : null })
        .where(eq(posts.id, req.params.id)).returning(colunas);
      if (!post) return reply.code(404).send({ erro: "Post não encontrado" });
      return reply.send(post);
    });

  app.get("/arquivados", { schema: { response: { 200: z.array(postResposta) } } },
  async () =>
    db.select(colunas).from(posts)
      .where(isNotNull(posts.arquivado_em))
      .orderBy(desc(posts.arquivado_em)));
};

