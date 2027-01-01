CREATE TABLE "itens" (
	"id" serial PRIMARY KEY NOT NULL,
	"nome" text NOT NULL,
	"categoria" text NOT NULL,
	"cor" text DEFAULT '' NOT NULL,
	"tamanho" text DEFAULT '' NOT NULL,
	"quantidade" integer DEFAULT 0 NOT NULL,
	"minimo" integer DEFAULT 0 NOT NULL,
	"por_pedido" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "itens_nome_cor_tamanho_unique" UNIQUE("nome","cor","tamanho")
);
--> statement-breakpoint
CREATE TABLE "movimentos" (
	"id" serial PRIMARY KEY NOT NULL,
	"item_id" integer NOT NULL,
	"pedido_id" integer,
	"quantidade" integer NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "pedidos" (
	"id" serial PRIMARY KEY NOT NULL,
	"cliente" text NOT NULL,
	"status" text DEFAULT 'novo' NOT NULL,
	"criado_em" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "movimentos" ADD CONSTRAINT "movimentos_item_id_itens_id_fk" FOREIGN KEY ("item_id") REFERENCES "public"."itens"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "movimentos" ADD CONSTRAINT "movimentos_pedido_id_pedidos_id_fk" FOREIGN KEY ("pedido_id") REFERENCES "public"."pedidos"("id") ON DELETE no action ON UPDATE no action;