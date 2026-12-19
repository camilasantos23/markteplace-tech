package br.edu.ifpb.marketplace.interesse;

import br.edu.ifpb.marketplace.anuncio.EstadoAnuncio;

/** Linha da tabela interesse. Uso interno. */
record InteresseRegistro(long anuncioId, EstadoAnuncio estadoAoAdicionar, String adicionadoEm) {
}
