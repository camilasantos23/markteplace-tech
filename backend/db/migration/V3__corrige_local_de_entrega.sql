-- O projeto não tem mais chat: a negociação acontece pelo telefone/WhatsApp do anunciante.
-- Só altera o anúncio de exemplo que ainda tem o texto original; sem ele, não faz nada.
UPDATE anuncio SET local_entrega = 'Combinar pelo WhatsApp' WHERE local_entrega = 'Combinar pelo chat';
