import { Link } from 'react-router-dom';
import type { AnuncioResumo } from '../../types/anuncioBusca';
import styles from './CardMeuAnuncio.module.css';

interface CardMeuAnuncioProps {
  anuncio: AnuncioResumo;
  onAlterarEstado: (id: number, novoEstado: AnuncioResumo['estado']) => void;
}

export default function CardMeuAnuncio({ anuncio, onAlterarEstado }: CardMeuAnuncioProps) {
  const fotoUrl = anuncio.capaUrl?.trim();
  const precoFormatado = anuncio.modalidade === 'doacao'
    ? 'Gratuito'
    : typeof anuncio.preco === 'number' && Number.isFinite(anuncio.preco)
      ? anuncio.preco.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
      : 'Preço indisponível';
  const estados: Record<string, string> = {
    ativo: 'Ativo', pausado: 'Pausado', reservado: 'Reservado', 
    vendido: 'Vendido', concluido: 'Concluído'
  };

  return (
    <div className={styles.card}>
      {fotoUrl ? (
        <img src={fotoUrl} alt={anuncio.titulo} className={styles.imagem} loading="lazy" />
      ) : (
        <div className={styles.imagem} style={{ display: 'grid', placeItems: 'center' }} role="img" aria-label="Anúncio sem foto">
          Sem foto
        </div>
      )}
      
      <div className={styles.conteudo}>
        <h3 className={styles.titulo}>{anuncio.titulo}</h3>
        <p className={styles.preco}>{precoFormatado}</p>
        
        <div className={styles.statusWrap}>
          <span className={styles.badge}>{estados[anuncio.estado]}</span>
        </div>

        <div className={styles.acoes}>
          <Link to={`/anuncios/${anuncio.id}/editar`} className={styles.btnEditar}>
            Editar
          </Link>
          
          <select 
            className={styles.selectEstado}
            value={anuncio.estado}
            onChange={(e) => onAlterarEstado(anuncio.id, e.target.value as AnuncioResumo['estado'])}
          >
            <option value="ativo">Ativo</option>
            <option value="pausado">Pausado</option>
            <option value="reservado">Reservado</option>
            {anuncio.modalidade === 'venda' ? (
              <option value="vendido">Vendido</option>
            ) : (
              <option value="concluido">Concluído</option>
            )}
          </select>
        </div>
      </div>
    </div>
  );
}