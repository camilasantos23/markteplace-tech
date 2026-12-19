import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../store';
import { logout } from '../../store/slices/authSlice';
import styles from './Navbar.module.css';

export default function Navbar() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { usuario } = useAppSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  return (
    <header className={styles.header}>
      <nav className={styles.nav} aria-label="Navegação principal">
        <Link className={styles.brand} to="/vendas">
          <span className={styles.brandMark}>▥</span>
          <span>
            TechMarket
            <small>IFPB · Cajazeiras</small>
          </span>
        </Link>

        <div className={styles.links}>
          <NavLink
            to="/vendas"
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.linkActive : ''}`
            }
          >
            Explorar vendas
          </NavLink>

          <NavLink
            to="/doacoes"
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.linkActive : ''}`
            }
          >
            Doações
          </NavLink>

          {usuario?.papel === 'estudante' && (
            <NavLink to="/interesses" className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.linkActive : ''}`}>
              Meus interesses
            </NavLink>
          )}

          <NavLink
            to="/perfil"
            className={({ isActive }) =>
              `${styles.link} ${isActive ? styles.linkActive : ''}`
            }
          >
            Meu perfil
          </NavLink>
        </div>

        <div className={styles.actions}>
          {usuario?.nome && (
            <span className={styles.userName} title={usuario.nome}>
              Olá, {usuario.nome.split(' ')[0]}
            </span>
          )}

          <Link to="/anuncios/novo" className={styles.ctaButton}>
            + Criar anúncio
          </Link>

          <button
            type="button"
            className={styles.logoutButton}
            onClick={handleLogout}
          >
            Sair
          </button>
        </div>
      </nav>
    </header>
  );
}