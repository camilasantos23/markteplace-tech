package br.edu.ifpb.marketplace.anuncio;

/** Filtros das listagens de anúncios. Campos nulos não filtram. {@code busca} procura no título. */
record FiltroAnuncios(
        Modalidade modalidade,
        String categoriaSlug,
        Long precoMinCentavos,
        Long precoMaxCentavos,
        Long usuarioId,
        EstadoAnuncio estado,
        String busca,
        boolean incluirRemovidos) {
}
