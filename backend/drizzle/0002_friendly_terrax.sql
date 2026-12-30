CREATE TABLE "influenciadores" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"arroba" text NOT NULL,
	"seguidores" integer DEFAULT 0 NOT NULL,
	"status" text DEFAULT 'ideia' NOT NULL,
	"tipo_parceria" text,
	"valor_centavos" integer,
	"cupom" text,
	"seguidores_ganhos" integer DEFAULT 0 NOT NULL,
	"vendas" integer DEFAULT 0 NOT NULL,
	"observacoes" text,
	CONSTRAINT "influenciadores_arroba_unique" UNIQUE("arroba"),
	CONSTRAINT "status_valido" CHECK ("influenciadores"."status" IN ('ideia','aprovado','proximo_envio','parceria_ativa','descartado')),
	CONSTRAINT "tipo_valido" CHECK ("influenciadores"."tipo_parceria" IN ('envio_peca','permuta','valor_fixo','comissao')),
	CONSTRAINT "tipo_obrigatorio" CHECK ("influenciadores"."status" NOT IN ('proximo_envio','parceria_ativa') OR "influenciadores"."tipo_parceria" IS NOT NULL)
);
