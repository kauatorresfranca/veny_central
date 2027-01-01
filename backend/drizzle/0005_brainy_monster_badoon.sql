CREATE TABLE "movimentacoes" (
	"id" serial PRIMARY KEY NOT NULL,
	"variante_id" integer NOT NULL,
	"pedido_id" integer,
	"quantidade" integer NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "produtos" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"categoria" text NOT NULL,
	"tipo" text NOT NULL,
	CONSTRAINT "produtos_nome_unique" UNIQUE("nome")
);
--> statement-breakpoint
CREATE TABLE "variantes" (
	"id" serial PRIMARY KEY NOT NULL,
	"produto_id" integer NOT NULL,
	"opcoes" jsonb NOT NULL,
	"quantidade" integer DEFAULT 0 NOT NULL,
	"minimo" integer DEFAULT 0 NOT NULL,
	"por_pedido" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "variantes_produto_id_opcoes_unique" UNIQUE("produto_id","opcoes")
);
--> statement-breakpoint
DROP TABLE "itens" CASCADE;--> statement-breakpoint
DROP TABLE "movimentos" CASCADE;--> statement-breakpoint
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_variante_id_variantes_id_fk" FOREIGN KEY ("variante_id") REFERENCES "public"."variantes"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movimentacoes" ADD CONSTRAINT "movimentacoes_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "variantes" ADD CONSTRAINT "variantes_produto_id_produtos_id_fk" FOREIGN KEY ("produto_id") REFERENCES "public"."produtos"("id") ON DELETE no action ON UPDATE no action;