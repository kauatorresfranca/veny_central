CREATE TABLE "posts" (
	"id" serial PRIMARY KEY NOT NULL,
	"titulo" text NOT NULL,
	"formato" text NOT NULL,
	"midia" text NOT NULL,
	"etapa" text DEFAULT 'a_fazer' NOT NULL,
	"data_publicacao" date NOT NULL,
	"prazo" date NOT NULL,
	CONSTRAINT "formato_valido" CHECK ("posts"."formato" IN ('reels','post','stories','comunidade')),
	CONSTRAINT "midia_valida" CHECK ("posts"."midia" IN ('foto','video')),
	CONSTRAINT "etapa_valida" CHECK ("posts"."etapa" IN ('a_fazer','gerando_imagens','gerando_video','edicao','pronto','publicado')),
	CONSTRAINT "prazo_antes" CHECK ("posts"."prazo" <= "posts"."data_publicacao"),
	CONSTRAINT "etapa_video" CHECK ("posts"."midia" = 'video' OR "posts"."etapa" <> 'gerando_video'),
	CONSTRAINT "reels_video" CHECK ("posts"."formato" <> 'reels' OR "posts"."midia" = 'video')
);
