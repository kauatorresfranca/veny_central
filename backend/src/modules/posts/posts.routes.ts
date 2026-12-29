import type { FastifyInstance } from "fastify";
import { pool } from "../../db";

const SITUACAO = `
  CASE
    WHEN etapa = 'publicado' THEN 'publicado'
    WHEN etapa = 'pronto' THEN 'pronto'
    WHEN prazo < CURRENT_DATE THEN 'atrasado'
    WHEN prazo - CURRENT_DATE <= 2 THEN 'atencao'
    ELSE 'com_folga'
  END AS situacao
`;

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
  app.post<{ Body: Record<string, string> }>("/", { schema: criar }, async (req, reply) => {
    const { titulo, formato, midia, data_publicacao, prazo } = req.body;
    const { rows } = await pool.query(
      `INSERT INTO posts (titulo, formato, midia, data_publicacao, prazo)
       VALUES ($1, $2, $3, $4, $5) RETURNING *, ${SITUACAO}`,
      [titulo, formato, midia, data_publicacao, prazo]
    );
    return reply.code(201).send(rows[0]);
  });

  app.get<{ Querystring: { mes: string } }>("/", { schema: listar }, async (req) => {
    const { rows } = await pool.query(
      `SELECT *, ${SITUACAO} FROM posts
       WHERE data_publicacao >= $1::date
         AND data_publicacao < $1::date + INTERVAL '1 month'
       ORDER BY data_publicacao`,
      [`${req.query.mes}-01`]
    );
    return rows;
  });

  app.patch<{ Params: { id: number }; Body: { etapa: string } }>(
    "/:id/etapa",
    { schema: mudarEtapa },
    async (req, reply) => {
      const { rows } = await pool.query(
        `UPDATE posts SET etapa = $1 WHERE id = $2 RETURNING *, ${SITUACAO}`,
        [req.body.etapa, req.params.id]
      );
      if (!rows[0]) return reply.code(404).send({ erro: "Post não encontrado" });
      return rows[0];
    }
  );
}