package br.edu.ifpb.marketplace.interesse;

import java.util.ArrayList;
import java.util.List;

import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

import br.edu.ifpb.marketplace.anuncio.EstadoAnuncio;
import br.edu.ifpb.marketplace.anuncio.Modalidade;

@Repository
class InteresseRepositorio {

    private static final String SELECT = "SELECT anuncio_id, estado_ao_adicionar, adicionado_em FROM interesse";

    private final JdbcClient jdbc;

    InteresseRepositorio(JdbcClient jdbc) {
        this.jdbc = jdbc;
    }

    /** Os adicionados por último primeiro. */
    List<InteresseRegistro> doUsuario(long usuarioId) {
        return jdbc.sql(SELECT + " WHERE usuario_id = ? ORDER BY adicionado_em DESC, rowid DESC")
                .param(usuarioId)
                .query(InteresseRegistro.class)
                .list();
    }

    InteresseRegistro buscar(long usuarioId, long anuncioId) {
        return jdbc.sql(SELECT + " WHERE usuario_id = ? AND anuncio_id = ?")
                .params(usuarioId, anuncioId)
                .query(InteresseRegistro.class)
                .single();
    }

    /** Se o anúncio já está na lista, mantém o estado e a data de quando entrou. */
    void adicionar(long usuarioId, long anuncioId, EstadoAnuncio estado) {
        jdbc.sql("""
                INSERT INTO interesse (usuario_id, anuncio_id, estado_ao_adicionar) VALUES (?, ?, ?)
                ON CONFLICT (usuario_id, anuncio_id) DO NOTHING
                """)
                .params(usuarioId, anuncioId, estado.name())
                .update();
    }

    void remover(long usuarioId, long anuncioId) {
        jdbc.sql("DELETE FROM interesse WHERE usuario_id = ? AND anuncio_id = ?")
                .params(usuarioId, anuncioId)
                .update();
    }

    List<ContagemInteresse> maisDesejados(Modalidade modalidade, String categoriaSlug, int offset, int limite) {
        var params = new ArrayList<Object>();
        String from = fromDoRanking(modalidade, categoriaSlug, params);
        params.add(limite);
        params.add(offset);
        // Empate: o anúncio mais recente primeiro
        return jdbc.sql("SELECT a.id AS anuncio_id, COUNT(*) AS interessados" + from
                + " GROUP BY a.id ORDER BY interessados DESC, a.publicado_em DESC, a.id DESC LIMIT ? OFFSET ?")
                .params(params)
                .query(ContagemInteresse.class)
                .list();
    }

    long contarDesejados(Modalidade modalidade, String categoriaSlug) {
        var params = new ArrayList<Object>();
        return jdbc.sql("SELECT COUNT(DISTINCT a.id)" + fromDoRanking(modalidade, categoriaSlug, params))
                .params(params)
                .query(Long.class)
                .single();
    }

    /** Interesses dos últimos 30 dias em anúncios ativos. */
    private static String fromDoRanking(Modalidade modalidade, String categoriaSlug, List<Object> params) {
        String sql = """
                 FROM interesse i
                 JOIN anuncio a ON a.id = i.anuncio_id
                 JOIN categoria c ON c.id = a.categoria_id
                WHERE a.estado = 'ativo' AND a.removido_em IS NULL
                  AND i.adicionado_em >= strftime('%Y-%m-%dT%H:%M:%SZ', 'now', '-30 days')
                """;
        if (modalidade != null) {
            sql += " AND a.modalidade = ?";
            params.add(modalidade.name());
        }
        if (categoriaSlug != null) {
            sql += " AND c.slug = ?";
            params.add(categoriaSlug);
        }
        return " " + sql;
    }
}
