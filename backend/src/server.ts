import Fastify, { type FastifyError } from "fastify";
import { postsRoutes } from "./modules/posts/posts.routes";

const app = Fastify({ logger: true });

app.setErrorHandler((err: FastifyError, req, reply) => {
  const codigo = (err.cause as { code?: string })?.code ?? err.code ?? "";
  if (/^2[23]/.test(codigo)) {
    return reply.code(400).send({ erro: "Dados inválidos" });
  }
  if (err.statusCode && err.statusCode < 500) {
    return reply.code(err.statusCode).send({ erro: err.message });
  }
  req.log.error(err);
  return reply.code(500).send({ erro: "Erro interno" });
});

app.register(postsRoutes, { prefix: "/posts" });

await app.listen({ port: 3000 });