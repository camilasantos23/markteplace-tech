INSERT INTO categoria (nome, slug) VALUES
    ('Periféricos', 'perifericos'),
    ('Peças e componentes', 'pecas-e-componentes')
ON CONFLICT(slug) DO NOTHING;