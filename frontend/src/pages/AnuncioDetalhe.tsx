import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { buscarAnuncioThunk, limparAnuncio } from '../store/slices/anunciosSlice';
import styles from './AnuncioDetalhe.module.css';
import ControleInteresse from '../components/interesses/ControleInteresse';

export default function AnuncioDetalhe() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const { atual: anuncio, loading, error } = useAppSelector((s) => s.anuncios);
  const [fotoAtiva, setFotoAtiva] = useState<string | null>(null);

  useEffect(() => {
    if (id) {
      dispatch(buscarAnuncioThunk(Number(id)));
    }
    return () => { dispatch(limparAnuncio()); };
  }, [id, dispatch]);

  useEffect(() => {
    setFotoAtiva(null);
  }, [anuncio]);

  if (loading) return <p style={{ padding: 40, textAlign: 'center' }}>Carregando anúncio...</p>;
  if (error) return <p style={{ padding: 40, color: 'red', textAlign: 'center' }}>{error}</p>;
  if (!anuncio) return null;
  const fotos = (anuncio.fotos ?? []).filter(foto => Boolean(foto.url?.trim()));
  const fotoPrincipal = fotos.some(foto => foto.url === fotoAtiva)
    ? fotoAtiva
    : fotos.find(foto => foto.capa)?.url ?? fotos[0]?.url;

  // O backend envia preço em reais e publicadoEm (DTO AnuncioDetalhe).
  const detalhe = anuncio as typeof anuncio & { preco?: number | null; publicadoEm?: string };
  const precoReais = detalhe.preco ?? (anuncio.precoCentavos == null ? null : anuncio.precoCentavos / 100);
  const precoFormatado = anuncio.modalidade === 'doacao' ? 'Gratuito' :
    precoReais == null ? 'Preço indisponível' : precoReais.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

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
          {fotoPrincipal ? (
            <img src={fotoPrincipal} alt={anuncio.titulo} className={styles.imagemPrincipal} />
          ) : (
            <div className={styles.imagemPrincipal} style={{ display: 'grid', placeItems: 'center' }}>Sem foto</div>
          )}
          
          {fotos.length > 1 && (
            <div className={styles.miniaturas}>
              {fotos.map(foto => (
                <img 
                  key={foto.id} 
                  src={foto.url} 
                  alt=""
                  className={`${styles.miniatura} ${fotoPrincipal === foto.url ? styles.miniaturaAtiva : ''}`}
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
            <li><span>Publicado em:</span> <strong>{new Date(detalhe.publicadoEm ?? anuncio.criadoEm).toLocaleDateString('pt-BR')}</strong></li>
          </ul>
          <Link to={`/usuarios/${anuncio.anunciante.id}`} style={{ textDecoration: 'none' }}>
            <div className={styles.cardAnunciante}>
              {anuncio.anunciante.fotoUrl ? (
                <img src={anuncio.anunciante.fotoUrl} alt={anuncio.anunciante.nome} className={styles.avatarAnunciante} />
              ) : (
                <span aria-hidden="true" className={styles.avatarAnunciante}
                  style={{ display: 'grid', placeItems: 'center', background: '#eaf0ff', color: '#2d60e8', fontWeight: 700 }}>
                  {anuncio.anunciante.nome.charAt(0).toUpperCase()}
                </span>
              )}
              <div>
                <span style={{ fontSize: 12, color: '#78869d', display: 'block' }}>Anunciado por</span>
                <span className={styles.linkAnunciante}>{anuncio.anunciante.nome} →</span>
              </div>
            </div>
          </Link>

          <div className={styles.botoesAcao}>
            <ControleInteresse anuncioId={anuncio.id} anuncianteId={anuncio.anunciante.id} estado={anuncio.estado} />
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