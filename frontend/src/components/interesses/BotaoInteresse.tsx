import styles from './Interesse.module.css';

export interface BotaoInteresseProps {
  adicionado: boolean;
  ocupado: boolean;
  indisponivel?: boolean;
  onToggle: () => void;
}

export default function BotaoInteresse({ adicionado, ocupado, indisponivel = false, onToggle }: BotaoInteresseProps) {
  return (
    <button type="button" className={styles.botaoInteresse}
      aria-pressed={adicionado} disabled={ocupado || indisponivel} onClick={onToggle}>
      <span aria-hidden="true">{adicionado ? '♥' : '♡'}</span>
      {ocupado ? 'Aguarde...' : adicionado ? 'Remover interesse' : 'Tenho interesse'}
    </button>
  );
}
