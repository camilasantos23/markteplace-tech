import { Link, Navigate } from 'react-router-dom';
import { useInteresses } from '../hooks/useInteresses';
import { useAppDispatch } from '../store';
import { removerInteresseThunk } from '../store/slices/interessesSlice';
import CardInteresse from '../components/interesses/CardInteresse';
import styles from './Interesses.module.css';

export default function Interesses() {
  const dispatch = useAppDispatch();
  const { itens, loading, carregado, error, usuario, atualizar } = useInteresses();
  if (!usuario) return <p className={styles.status}>Carregando sessão...</p>;
  if (usuario.papel !== 'estudante') return <Navigate to="/admin" replace />;

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecalho}>
        <div>
          <h1>Minha lista de interesses</h1>
          <p>Acompanhe os anúncios que você salvou e suas mudanças de estado.</p>
        </div>
        <Link className={styles.explorar} to="/vendas">Explorar vendas</Link>
      </header>
      <div className={styles.toolbar}>
        <span>{carregado ? `${itens.length} anúncio(s) salvo(s)` : 'Lista de interesses'}</span>
        <button type="button" className={styles.atualizar} onClick={atualizar} disabled={loading}>Atualizar lista</button>
      </div>

      <section aria-live="polite" aria-busy={loading}>
        {loading && <p className={styles.status}>Carregando interesses...</p>}
        {error && <p className={styles.erro} role="alert">{error} Use “Atualizar lista” para tentar novamente.</p>}
        {!loading && carregado && itens.length === 0 && (
          <div className={styles.vazio}>
            <span aria-hidden="true">♡</span>
            <h2>Nenhum anúncio salvo</h2>
            <p>Abra um anúncio de outro estudante e clique em “Tenho interesse”.</p>
            <Link to="/vendas" className={styles.explorar}>Ver anúncios</Link>
          </div>
        )}
        {itens.length > 0 && <div className={styles.lista}>
          {itens.map(i => (
            <CardInteresse key={i.anuncio.id} interesse={i} ocupado={loading || !carregado}
              onRemover={id => { dispatch(removerInteresseThunk(id)); }} />
          ))}
        </div>}
      </section>
    </main>
  );
}
