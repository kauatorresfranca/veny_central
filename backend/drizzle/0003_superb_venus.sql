CREATE TABLE "tarefas" (
	"id" serial PRIMARY KEY NOT NULL,
	"titulo" text NOT NULL,
	"descricao" text,
	"responsavel" text,
	"prioridade" text DEFAULT 'media' NOT NULL,
	"status" text DEFAULT 'a_fazer' NOT NULL,
	"prazo" date,
	CONSTRAINT "prioridade_valida" CHECK ("tarefas"."prioridade" IN ('baixa','media','alta')),
	CONSTRAINT "status_tarefa_valido" CHECK ("tarefas"."status" IN ('a_fazer','fazendo','concluida'))
);
