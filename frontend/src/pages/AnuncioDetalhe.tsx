import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { buscarAnuncioThunk, limparAnuncio } from '../store/slices/anunciosSlice';
import styles from './AnuncioDetalhe.module.css';

export default function AnuncioDetalhe() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { atual: anuncio, loading, error } = useAppSelector((s) => s.anuncios);
  const [fotoAtiva, setFotoAtiva] = useState<string>('');

  useEffect(() => {
    if (id) {
      dispatch(buscarAnuncioThunk(Number(id)));
    }
    return () => { dispatch(limparAnuncio()); };
  }, [id, dispatch]);

  useEffect(() => {
    if (anuncio?.fotos && anuncio.fotos.length > 0) {
      const capa = anuncio.fotos.find(f => f.capa)?.url ?? anuncio.fotos[0].url;
      setFotoAtiva(capa);
    }
  }, [anuncio]);

  if (loading) return <p style={{ padding: 40, textAlign: 'center' }}>Carregando anúncio...</p>;
  if (error) return <p style={{ padding: 40, color: 'red', textAlign: 'center' }}>{error}</p>;
  if (!anuncio) return null;
  const precoFormatado = anuncio.modalidade === 'doacao' || !anuncio.precoCentavos 
    ? 'Gratuito' 
    : `R$ ${(anuncio.precoCentavos / 100).toFixed(2).replace('.', ',')}`;

  const conservacao = {
    novo: 'Novo', seminovo: 'Seminovo', usado: 'Usado'
  }[anuncio.estadoConservacao] || anuncio.estadoConservacao;

  return (
    <main className={styles.pagina}>
      <div className={styles.cabecalho}>
        <p style={{ color: '#2d60e8', fontWeight: 800, fontSize: 12, letterSpacing: '0.1em', marginBottom: 8 }}>
          {anuncio.categoria.nome.toUpperCase()}
        </p>
        <h1>{anuncio.titulo}</h1>
      </div>
      
      <div className={styles.layout}>
        {/* COLUNA ESQUERDA: Galeria */}
        <div className={styles.galeria}>
          <img src={fotoAtiva} alt={anuncio.titulo} className={styles.imagemPrincipal} />
          
          {anuncio.fotos.length > 1 && (
            <div className={styles.miniaturas}>
              {anuncio.fotos.map(foto => (
                <img 
                  key={foto.id} 
                  src={foto.url} 
                  alt=""
                  className={`${styles.miniatura} ${fotoAtiva === foto.url ? styles.miniaturaAtiva : ''}`}
                  onClick={() => setFotoAtiva(foto.url)}
                />
              ))}
            </div>
          )}
        </div>
        
        {/* COLUNA DIREITA: Informações */}
        <aside className={styles.painel}>
          <span className={styles.badgeModalidade}>
            {anuncio.modalidade === 'venda' ? 'À Venda' : 'Doação'}
          </span>
          
          <h2 className={styles.preco}>{precoFormatado}</h2>
          <h3 className={styles.titulo}>{anuncio.titulo}</h3>
          
          <ul className={styles.detalhesLista}>
            <li><span>Estado:</span> <strong>{conservacao}</strong></li>
            <li><span>Local de entrega:</span> <strong>{anuncio.localEntrega}</strong></li>
            <li><span>Publicado em:</span> <strong>{new Date(anuncio.criadoEm).toLocaleDateString('pt-BR')}</strong></li>
          </ul>
          <Link to={`/usuarios/${anuncio.anunciante.id}`} style={{ textDecoration: 'none' }}>
            <div className={styles.cardAnunciante}>
              <img 
                src={anuncio.anunciante.fotoUrl ?? 'https://via.placeholder.com/150'} 
                alt={anuncio.anunciante.nome} 
                className={styles.avatarAnunciante} 
              />
              <div>
                <span style={{ fontSize: 12, color: '#78869d', display: 'block' }}>Anunciado por</span>
                <span className={styles.linkAnunciante}>{anuncio.anunciante.nome} →</span>
              </div>
            </div>
          </Link>

          <div className={styles.botoesAcao}>
            <button className={styles.btnSecundario} disabled>Tenho interesse</button>
            <button className={styles.btnPrimario} disabled>Negociar</button>
          </div>
        </aside>
      </div>
      
      <section className={styles.descricao}>
        <h2>Descrição do produto</h2>
        <p>{anuncio.descricao}</p>
      </section>
    </main>
  );
}