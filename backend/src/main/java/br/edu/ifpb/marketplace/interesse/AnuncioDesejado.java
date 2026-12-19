package br.edu.ifpb.marketplace.interesse;

import br.edu.ifpb.marketplace.anuncio.AnuncioResumo;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Posição no ranking de mais desejados")
public record AnuncioDesejado(
        @Schema(description = "Posição no ranking, a partir de 1, já com os filtros aplicados", example = "1") long posicao,
        @Schema(description = "Estudantes que adicionaram o anúncio nos últimos 30 dias", example = "7") long interessados,
        AnuncioResumo anuncio) {
}
