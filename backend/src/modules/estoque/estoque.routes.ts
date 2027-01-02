import type { FastifyPluginAsyncZod } from "fastify-type-provider-zod";
import { and, asc, desc, eq, gt, gte, inArray, ne, sql } from "drizzle-orm";
import { z } from "zod";
import { db } from "../../db/index";
import { movimentacoes, pedidos, produtos, variantes } from "../../db/estoque";
import { clientes } from "../../db/clientes";


const falha = (mensagem: string) => Object.assign(new Error(mensagem), { statusCode: 400 });
const id = z.object({ id: z.coerce.number().int().positive() });
const natural = z.number().int().min(0);
const texto = z.string().trim().min(1);

const grade = z.object({
  minimo: natural,
  por_pedido: natural,
  variacoes: z.array(z.object({ nome: texto, valores: z.array(texto).min(1) })).max(3),
});
const novoProduto = grade.extend({ nome: texto, categoria: texto, tipo: z.enum(produtos.tipo.enumValues) });
const novoPedido = z.object({
  cliente_id: z.number().int(),
  produtos: z.array(z.object({ item_id: z.number().int(), quantidade: z.number().int().positive() })).min(1),
});

// todas as combinações: Cor x Tamanho x ...
function linhas(produto_id: number, { variacoes, minimo, por_pedido }: z.infer<typeof grade>) {
  let combos: Record<string, string>[] = [{}];
  for (const v of variacoes) combos = combos.flatMap((c) => v.valores.map((valor) => ({ ...c, [v.nome]: valor })));
  return combos.map((opcoes) => ({ produto_id, opcoes, minimo, por_pedido }));
}

const insumos = () => db.select({ id: produtos.id }).from(produtos).where(eq(produtos.tipo, "insumo"));
const vendaveis = () => db.select({ id: produtos.id }).from(produtos).where(eq(produtos.tipo, "produto"));

export const estoqueRoutes: FastifyPluginAsyncZod = async (app) => {
  app.get("/itens", async () =>
    db.select({
      id: variantes.id, produto_id: produtos.id, nome: produtos.nome, categoria: produtos.categoria,
      tipo: produtos.tipo, opcoes: variantes.opcoes, quantidade: variantes.quantidade, minimo: variantes.minimo,
    }).from(variantes).innerJoin(produtos, eq(variantes.produto_id, produtos.id))
      .orderBy(asc(produtos.nome), asc(variantes.id)));

  app.post("/produtos", { schema: { body: novoProduto } }, async (req, reply) => {
    const { nome, categoria, tipo } = req.body;
    await db.transaction(async (tx) => {
      const [p] = await tx.insert(produtos).values({ nome, categoria, tipo }).onConflictDoNothing().returning();
      if (!p) throw falha("Já existe um produto com esse nome");
      await tx.insert(variantes).values(linhas(p.id, req.body));
    });
    return reply.code(201).send({ ok: true });
  });

  app.post("/produtos/:id/variantes", { schema: { params: id, body: grade } }, async (req, reply) => {
    await db.insert(variantes).values(linhas(req.params.id, req.body)).onConflictDoNothing();
    return reply.code(201).send({ ok: true });
  });

  app.post("/itens/:id/ajuste",
    { schema: { params: id, body: z.object({ quantidade: z.number().int() }) } },
    async (req) => db.transaction(async (tx) => {
      const nova = sql`${variantes.quantidade} + ${req.body.quantidade}`;
      const [v] = await tx.update(variantes).set({ quantidade: nova })
        .where(and(eq(variantes.id, req.params.id), gte(nova, 0))).returning();
      if (!v) throw falha("O estoque ficaria negativo");
      await tx.insert(movimentacoes).values({ variante_id: v.id, quantidade: req.body.quantidade });
      return v;
    }));

  app.get("/pedidos", async () => db.select().from(pedidos).orderBy(desc(pedidos.id)));

  app.post("/pedidos", { schema: { body: novoPedido } }, async (req, reply) => {
    const pedido = await db.transaction(async (tx) => {
     const [c] = await tx.select().from(clientes).where(eq(clientes.id, req.body.cliente_id));
      if (!c) throw falha("Cliente não encontrado");
      const [p] = await tx.insert(pedidos).values({ cliente: c.nome, cliente_id: c.id }).returning();
      for (const { item_id, quantidade } of req.body.produtos) {
        const [ok] = await tx.update(variantes)
          .set({ quantidade: sql`${variantes.quantidade} - ${quantidade}` })
          .where(and(eq(variantes.id, item_id), gte(variantes.quantidade, quantidade),
            inArray(variantes.produto_id, vendaveis())))
          .returning();
        if (!ok) throw falha("Estoque insuficiente para um dos produtos");
        await tx.insert(movimentacoes).values({ variante_id: item_id, pedido_id: p.id, quantidade: -quantidade });
      }
      const usados = await tx.update(variantes)
        .set({ quantidade: sql`${variantes.quantidade} - ${variantes.por_pedido}` })
        .where(and(gt(variantes.por_pedido, 0), inArray(variantes.produto_id, insumos())))
        .returning();
      if (usados.length) {
        await tx.insert(movimentacoes).values(
          usados.map((v) => ({ variante_id: v.id, pedido_id: p.id, quantidade: -v.por_pedido })));
      }
      return p;
    });
    return reply.code(201).send(pedido);
  });

  app.patch("/pedidos/:id/status",
    { schema: { params: id, body: z.object({ status: z.enum(["enviado", "cancelado"]) }) } },
    async (req) => db.transaction(async (tx) => {
      const [p] = await tx.update(pedidos).set({ status: req.body.status })
        .where(and(eq(pedidos.id, req.params.id), ne(pedidos.status, "cancelado"))).returning();
      if (!p) throw falha("Pedido não existe ou já foi cancelado");
      if (p.status === "cancelado") {
        const saidas = await tx.select().from(movimentacoes).where(eq(movimentacoes.pedido_id, p.id));
        for (const s of saidas) {
          await tx.update(variantes).set({ quantidade: sql`${variantes.quantidade} - ${s.quantidade}` })
            .where(eq(variantes.id, s.variante_id));
          await tx.insert(movimentacoes).values({ variante_id: s.variante_id, pedido_id: p.id, quantidade: -s.quantidade });
        }
      }
      return p;
    }));
};
