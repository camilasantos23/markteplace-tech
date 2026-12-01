import { Link } from 'react-router-dom';
import type { Anuncio } from '../../types';
import styles from './CardMeuAnuncio.module.css';

interface CardMeuAnuncioProps {
  anuncio: Anuncio;
  onAlterarEstado: (id: number, novoEstado: Anuncio['estado']) => void;
}

export default function CardMeuAnuncio({ anuncio, onAlterarEstado }: CardMeuAnuncioProps) {
  const fotoUrl = anuncio.fotos?.find((f) => f.capa)?.url ?? anuncio.fotos?.[0]?.url ?? 'https://via.placeholder.com/300x180/2d144b/b8a6c9?text=Sem+Foto';
  const precoFormatado = anuncio.precoCentavos 
    ? `R$ ${(anuncio.precoCentavos / 100).toFixed(2).replace('.', ',')}`
    : 'Gratuito';
  const estados: Record<string, string> = {
    ativo: 'Ativo', pausado: 'Pausado', reservado: 'Reservado', 
    vendido: 'Vendido', concluido: 'Concluído'
  };

  return (
    <div className={styles.card}>
      <img src={fotoUrl} alt={anuncio.titulo} className={styles.imagem} />
      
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
            onChange={(e) => onAlterarEstado(anuncio.id, e.target.value as Anuncio['estado'])}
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