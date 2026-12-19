-- Etapa 2: lista de interesse, remoção de anúncios e conta de administrador.
-- Migração do Flyway, aplicada pela API ao subir. Não edite depois de aplicada: crie uma migração nova.

-- Remoção pelo administrador. O anúncio continua no banco, para o dono ver o motivo em /perfil.
ALTER TABLE anuncio ADD COLUMN removido_em TEXT;
ALTER TABLE anuncio ADD COLUMN motivo_remocao TEXT
  CHECK ((removido_em IS NULL) = (motivo_remocao IS NULL));

CREATE TABLE interesse (
  usuario_id          INTEGER NOT NULL REFERENCES usuario (id) ON DELETE CASCADE,
  anuncio_id          INTEGER NOT NULL REFERENCES anuncio (id) ON DELETE CASCADE,
  -- Para a lista mostrar que o anúncio mudou de estado desde que foi adicionado
  estado_ao_adicionar TEXT NOT NULL
                      CHECK (estado_ao_adicionar IN ('ativo', 'pausado', 'reservado', 'vendido', 'concluido')),
  adicionado_em       TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  PRIMARY KEY (usuario_id, anuncio_id)
);

CREATE INDEX idx_interesse_anuncio ON interesse (anuncio_id, adicionado_em);

-- Administrador de exemplo, com a senha "senha123". Administradores não se cadastram pelo sistema.
INSERT INTO usuario (nome, email, senha_hash, papel) VALUES
  ('Administrador de Exemplo', 'admin@ifpb.edu.br', '$2y$10$gSKL.siB69Xlo8mvaO17QOXct0eEke9fMD7DTL5pmmOoGCBNtS8BW', 'administrador')
  ON CONFLICT (email) DO NOTHING;
