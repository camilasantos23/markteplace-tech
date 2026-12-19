import { Link } from 'react-router-dom';
import type { Interesse } from '../../types/interesse';
import styles from './Interesse.module.css';

export function rotuloEstado(estado: Interesse['estadoAtual']): string {
  switch (estado) {
    case 'ativo': return 'Ativo';
    case 'pausado': return 'Pausado';
    case 'reservado': return 'Reservado';
    case 'vendido': return 'Vendido';
    case 'concluido': return 'Concluído';
    default: return 'Indisponível';
  }
}

interface Props { interesse: Interesse; ocupado?: boolean; onRemover: (id: number) => void; }

export default function CardInteresse({ interesse, ocupado = false, onRemover }: Props) {
  const { anuncio, estadoAoAdicionar, estadoAtual, removido } = interesse;
  const mudou = !removido && estadoAoAdicionar !== estadoAtual;
  const preco = anuncio.modalidade === 'doacao' ? 'Gratuito' :
    anuncio.preco === null ? 'Preço indisponível' : anuncio.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  return (
    <article className={styles.card}>
      <div className={styles.imagem}>
        {anuncio.capaUrl && !removido
          ? <img src={anuncio.capaUrl} alt={anuncio.titulo} loading="lazy" />
          : <span>Sem foto</span>}
      </div>
      <div className={styles.dados}>
        <span className={styles.modalidade}>{anuncio.modalidade === 'venda' ? 'Venda' : 'Doação'}</span>
        <h2>{removido ? anuncio.titulo : <Link to={`/anuncios/${anuncio.id}`}>{anuncio.titulo}</Link>}</h2>
        <p className={styles.preco}>{preco}</p>
        <span className={removido ? styles.estadoRemovido : estadoAtual === 'ativo' ? styles.estadoAtivo : styles.estadoOutro}>
          {removido ? 'Removido' : rotuloEstado(estadoAtual)}
        </span>
        {removido && <p className={styles.avisoRemovido}>Este anúncio foi removido e não está mais disponível.</p>}
        {mudou && <p className={styles.aviso}>Estado alterado: {rotuloEstado(estadoAoAdicionar)} → {rotuloEstado(estadoAtual)}.</p>}
      </div>
      <button type="button" className={styles.remover} disabled={ocupado}
        onClick={() => onRemover(anuncio.id)} aria-label={`Remover interesse: ${anuncio.titulo}`}>Remover</button>
    </article>
  );
}
