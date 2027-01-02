import Fastify, { type FastifyError } from "fastify";
import { validatorCompiler, serializerCompiler, hasZodFastifySchemaValidationErrors } from "fastify-type-provider-zod";
import { postsRoutes } from "./modules/posts/posts.routes";
import { influenciadoresRoutes } from "./modules/influenciadores/influenciadores.routes";
import { tarefasRoutes } from "./modules/tarefas/tarefas.routes";
import { estoqueRoutes } from "./modules/estoque/estoque.routes";
import { clientesRoutes } from "./modules/clientes/clientes.routes";


const app = Fastify({ logger: true });

app.setErrorHandler((err: FastifyError, req, reply) => {
  if (hasZodFastifySchemaValidationErrors(err)) {
  return reply.code(400).send({
    erro: "Dados inválidos",
    detalhes: err.validation.map((v) => ({ campo: v.instancePath, mensagem: v.message })),
  });
}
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

app.setValidatorCompiler(validatorCompiler);
app.setSerializerCompiler(serializerCompiler);

app.register(postsRoutes, { prefix: "api/posts" });
app.register(influenciadoresRoutes, { prefix: "/api/influenciadores" });
app.register(tarefasRoutes, { prefix: "/api/tarefas" });
app.register(estoqueRoutes, { prefix: "/api/estoque" });
app.register(clientesRoutes, { prefix: "/api/clientes" });
await app.listen({ port: 3000 });