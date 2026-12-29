CREATE TABLE posts (
  id              SERIAL PRIMARY KEY,
  titulo          TEXT NOT NULL,
  formato         TEXT NOT NULL CHECK (formato IN ('reels','post','stories','comunidade')),
  midia           TEXT NOT NULL CHECK (midia IN ('foto','video')),
  etapa           TEXT NOT NULL DEFAULT 'a_fazer' CHECK (etapa IN
    ('a_fazer','gerando_imagens','gerando_video','edicao','pronto','publicado')),
  data_publicacao DATE NOT NULL,
  prazo           DATE NOT NULL,
  CHECK (prazo <= data_publicacao),
  CHECK (midia = 'video' OR etapa <> 'gerando_video'),
  CHECK (formato <> 'reels' OR midia = 'video')
);