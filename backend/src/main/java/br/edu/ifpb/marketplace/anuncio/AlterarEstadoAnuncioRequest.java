package br.edu.ifpb.marketplace.anuncio;

import jakarta.validation.constraints.NotNull;

public record AlterarEstadoAnuncioRequest(
        @NotNull EstadoAnuncio estado
) {
}
