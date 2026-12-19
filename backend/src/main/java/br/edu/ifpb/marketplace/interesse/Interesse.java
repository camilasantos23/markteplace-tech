package br.edu.ifpb.marketplace.interesse;

import java.time.Instant;

import br.edu.ifpb.marketplace.anuncio.AnuncioResumo;
import br.edu.ifpb.marketplace.anuncio.EstadoAnuncio;
import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Anúncio na lista de interesse. Compare `estadoAoAdicionar` com `anuncio.estado` para saber se "
        + "mudou, e veja em `anuncio.removido` se o administrador o removeu.")
public record Interesse(
        @Schema(description = "O anúncio como está agora") AnuncioResumo anuncio,
        @Schema(description = "Estado do anúncio quando entrou na lista") EstadoAnuncio estadoAoAdicionar,
        Instant adicionadoEm) {
}
