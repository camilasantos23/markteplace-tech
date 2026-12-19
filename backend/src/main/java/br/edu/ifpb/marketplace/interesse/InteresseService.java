package br.edu.ifpb.marketplace.interesse;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import br.edu.ifpb.marketplace.anuncio.AnuncioResumo;
import br.edu.ifpb.marketplace.anuncio.AnuncioService;
import br.edu.ifpb.marketplace.anuncio.Modalidade;
import br.edu.ifpb.marketplace.comum.ErroApi;
import br.edu.ifpb.marketplace.comum.Pagina;
import br.edu.ifpb.marketplace.comum.Paginacao;

@Service
public class InteresseService {

    private final InteresseRepositorio interesses;
    private final AnuncioService anuncios;

    InteresseService(InteresseRepositorio interesses, AnuncioService anuncios) {
        this.interesses = interesses;
        this.anuncios = anuncios;
    }

    @Transactional(readOnly = true)
    public List<Interesse> listar(long usuarioId) {
        List<InteresseRegistro> registros = interesses.doUsuario(usuarioId);
        Map<Long, AnuncioResumo> resumos = anuncios.resumos(
                registros.stream().map(InteresseRegistro::anuncioId).toList());
        return registros.stream().map(r -> interesse(r, resumos.get(r.anuncioId()))).toList();
    }

    @Transactional
    public Interesse adicionar(long usuarioId, long anuncioId) {
        AnuncioResumo anuncio = anuncios.resumoDisponivel(anuncioId);
        if (anuncio.anunciante().id() == usuarioId) {
            throw ErroApi.proibido("Você não pode adicionar o próprio anúncio à lista de interesse.");
        }
        interesses.adicionar(usuarioId, anuncioId, anuncio.estado());
        return interesse(interesses.buscar(usuarioId, anuncioId), anuncio);
    }

    public void remover(long usuarioId, long anuncioId) {
        interesses.remover(usuarioId, anuncioId);
    }

    @Transactional(readOnly = true)
    public Pagina<AnuncioDesejado> maisDesejados(Modalidade modalidade, String categoria, Paginacao paginacao) {
        long total = interesses.contarDesejados(modalidade, categoria);
        List<ContagemInteresse> contagens = interesses.maisDesejados(modalidade, categoria, paginacao.offset(),
                paginacao.tamanho());
        Map<Long, AnuncioResumo> resumos = anuncios.resumos(
                contagens.stream().map(ContagemInteresse::anuncioId).toList());
        List<AnuncioDesejado> itens = new ArrayList<>();
        for (ContagemInteresse c : contagens) {
            itens.add(new AnuncioDesejado(paginacao.offset() + itens.size() + 1L, c.interessados(),
                    resumos.get(c.anuncioId())));
        }
        return Pagina.de(itens, paginacao, total);
    }

    private static Interesse interesse(InteresseRegistro r, AnuncioResumo anuncio) {
        return new Interesse(anuncio, r.estadoAoAdicionar(), Instant.parse(r.adicionadoEm()));
    }
}
