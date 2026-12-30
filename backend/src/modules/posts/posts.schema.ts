import { z } from "zod";
import { posts } from "../../db/schema";

const etapa = z.enum(posts.etapa.enumValues);

export const criarPost = z
  .object({
    titulo: z.string().trim().min(1, "Informe o título").max(120),
    formato: z.enum(posts.formato.enumValues),
    midia: z.enum(posts.midia.enumValues),
    data_publicacao: z.iso.date(),
    prazo: z.iso.date(),
  })
  .refine((p) => p.prazo <= p.data_publicacao, {
    path: ["prazo"], message: "O prazo não pode passar da publicação",
  })
  .refine((p) => p.formato !== "reels" || p.midia === "video", {
    path: ["midia"], message: "Reels precisa ser vídeo",
  });

export const listarPosts = z.object({
  mes: z.string().regex(/^\d{4}-(0[1-9]|1[0-2])$/, "Use AAAA-MM"),
});

export const idPost = z.object({ id: z.coerce.number().int().positive() });
export const mudarEtapa = z.object({ etapa });

export const postResposta = criarPost.safeExtend({
  id: z.number(),
  etapa,
  situacao: z.enum(["publicado", "pronto", "atrasado", "atencao", "com_folga"]),
});

export const erro = z.object({ erro: z.string() });

// data de hoje (AAAA-MM-DD) no horário de Maceió
const hoje = () =>
  new Intl.DateTimeFormat("en-CA", { timeZone: "America/Maceio" }).format(new Date());

export const criarPostNovo = criarPost
  .refine((p) => p.data_publicacao >= hoje(), {
    path: ["data_publicacao"], message: "A publicação não pode ser no passado",
  })
  .refine((p) => p.prazo >= hoje(), {
    path: ["prazo"], message: "O prazo não pode ser no passado",
  });

export const mudarArquivado = z.object({ arquivado: z.boolean() });