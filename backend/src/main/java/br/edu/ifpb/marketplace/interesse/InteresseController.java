package br.edu.ifpb.marketplace.interesse;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

import br.edu.ifpb.marketplace.auth.Sessao;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.tags.Tag;

@RestController
@RequestMapping("/interesses")
@Tag(name = "Interesses", description = "Lista de interesse do estudante logado")
public class InteresseController {

    private final InteresseService service;

    public InteresseController(InteresseService service) {
        this.service = service;
    }

    @GetMapping
    @Operation(summary = "Lista de interesse completa, os adicionados por último primeiro",
            description = "Sem paginação, para o frontend saber se um anúncio está na lista. Inclui os anúncios que "
                    + "mudaram de estado ou foram removidos.")
    public List<Interesse> listar() {
        return service.listar(Sessao.usuarioId());
    }

    @PutMapping("/{anuncioId}")
    @Operation(summary = "Adiciona um anúncio à lista", description = "Sem corpo. Se ele já estiver na lista, nada muda.")
    @ApiResponse(responseCode = "200", description = "Na lista")
    @ApiResponse(responseCode = "403", description = "O anúncio é do próprio estudante")
    @ApiResponse(responseCode = "404", description = "Anúncio não encontrado ou removido")
    public Interesse adicionar(@PathVariable long anuncioId) {
        return service.adicionar(Sessao.usuarioId(), anuncioId);
    }

    @DeleteMapping("/{anuncioId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    @Operation(summary = "Tira um anúncio da lista", description = "Se ele não estiver na lista, nada muda.")
    @ApiResponse(responseCode = "204", description = "Fora da lista")
    public void remover(@PathVariable long anuncioId) {
        service.remover(Sessao.usuarioId(), anuncioId);
    }
}
