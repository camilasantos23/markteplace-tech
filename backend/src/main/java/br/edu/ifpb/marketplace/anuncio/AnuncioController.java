
package br.edu.ifpb.marketplace.anuncio;

import java.math.BigDecimal;

import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ModelAttribute;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.ResponseStatus;

import br.edu.ifpb.marketplace.auth.Sessao;
import br.edu.ifpb.marketplace.comum.Paginacao;
import jakarta.validation.Valid;

@RestController
@RequestMapping("/anuncios")
public class AnuncioController {

    private final AnuncioService service;

    public AnuncioController(AnuncioService service) {
        this.service = service;
    }

    @GetMapping
    public Object buscar(
        @RequestParam(required = false) Modalidade modalidade,
        @RequestParam(required = false) String categoria,
        @RequestParam(required = false) BigDecimal precoMin,
        @RequestParam(required = false) BigDecimal precoMax,
        @RequestParam(required = false) Ordem ordem,
        @RequestParam(required = false) Direcao direcao,
        @RequestParam(required = false) Integer pagina,
        @RequestParam(required = false) Integer tamanho
    ) {
        return service.buscar(
            modalidade,
            categoria,
            precoMin,
            precoMax,
            ordem,
            direcao,
            Paginacao.de(pagina, tamanho)
        );
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public AnuncioDetalhe criar(
        @Valid @ModelAttribute NovoAnuncioForm form
    ) {
        return service.criar(Sessao.usuarioId(), form);
    }

    @GetMapping("/{id}")
    public AnuncioDetalhe detalhe(@PathVariable long id) {
        return service.detalhe(id);
    }

    @PutMapping(
        path = "/{id}",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public AnuncioDetalhe editar(
        @PathVariable long id,
        @Valid @ModelAttribute EdicaoAnuncioForm form
    ) {
        return service.editar(Sessao.usuarioId(), id, form);
    }

    @PatchMapping("/{id}/estado")
    public AnuncioDetalhe alterarEstado(
        @PathVariable long id,
        @Valid @RequestBody AlterarEstadoAnuncioRequest dados
    ) {
        return service.alterarEstado(
            Sessao.usuarioId(),
            id,
            dados.estado()
        );
    }
}
