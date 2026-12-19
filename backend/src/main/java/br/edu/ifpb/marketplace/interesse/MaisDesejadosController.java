package br.edu.ifpb.marketplace.interesse;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import br.edu.ifpb.marketplace.anuncio.Modalidade;
import br.edu.ifpb.marketplace.comum.Pagina;
import br.edu.ifpb.marketplace.comum.Paginacao;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirements;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@Tag(name = "Mais desejados", description = "Ranking para o microfrontend do painel. Público, sem token.")
@SecurityRequirements
public class MaisDesejadosController {

    private final InteresseService service;

    public MaisDesejadosController(InteresseService service) {
        this.service = service;
    }

    @GetMapping("/anuncios/mais-desejados")
    @Operation(summary = "Anúncios ativos com mais interessados nos últimos 30 dias",
            description = "Do maior para o menor; no empate, o mais recente primeiro. Anúncios sem nenhum interessado "
                    + "no período não aparecem.")
    public Pagina<AnuncioDesejado> maisDesejados(
            @Parameter(description = "`venda` ou `doacao`") @RequestParam(required = false) Modalidade modalidade,
            @Parameter(description = "Slug da categoria", example = "eletronicos") @RequestParam(required = false) String categoria,
            @Parameter(description = "A partir de 1. Padrão: 1") @RequestParam(required = false) Integer pagina,
            @Parameter(description = "5, 10, 25 ou 50. Padrão: 10") @RequestParam(required = false) Integer tamanho) {
        return service.maisDesejados(modalidade, categoria, Paginacao.de(pagina, tamanho));
    }
}
