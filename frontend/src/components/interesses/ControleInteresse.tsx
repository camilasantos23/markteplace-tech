import { useAppDispatch } from '../../store';
import { adicionarInteresseThunk, removerInteresseThunk } from '../../store/slices/interessesSlice';
import { useInteresses } from '../../hooks/useInteresses';
import type { EstadoAnuncio } from '../../types';
import BotaoInteresse from './BotaoInteresse';
import styles from './Interesse.module.css';

interface Props { anuncioId: number; anuncianteId: number; estado: EstadoAnuncio; }

export default function ControleInteresse({ anuncioId, anuncianteId }: Props) {
  const dispatch = useAppDispatch();
  const { itens, loading, carregado, error, usuario, atualizar } = useInteresses();
  const adicionado = itens.some(i => i.anuncio.id === anuncioId);

  if (!usuario) return <p className={styles.ajuda}>Carregando sessão...</p>;
  if (usuario.papel !== 'estudante') return null;
  if (usuario.id === anuncianteId) return <p className={styles.ajuda}>Você é o anunciante deste produto.</p>;

  return (
    <div className={styles.controle}>
      <BotaoInteresse adicionado={adicionado} ocupado={loading}
        indisponivel={!carregado}
        onToggle={() => {
          if (adicionado) dispatch(removerInteresseThunk(anuncioId));
          else dispatch(adicionarInteresseThunk(anuncioId));
        }} />
      {error && <div role="alert" className={styles.erro}>{error}
        <button type="button" className={styles.linkBotao} onClick={atualizar} disabled={loading}>Atualizar lista</button>
      </div>}
    </div>
  );
}
