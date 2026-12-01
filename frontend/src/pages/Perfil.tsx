import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAppDispatch } from '../store';
import { alterarEstadoAnuncioThunk } from '../store/slices/anunciosSlice';
import { getMeuPerfil, type PerfilDetalhe } from '../api/perfil';
import CardMeuAnuncio from '../components/anuncios/CardMeuAnuncio';
import styles from './Perfil.module.css'; 

export default function Perfil() {
  const dispatch = useAppDispatch();
  const [dados, setDados] = useState<PerfilDetalhe | null>(null);
  const [erro, setErro] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMeuPerfil()
      .then(setDados)
      .catch((err) => setErro(err.response?.data?.mensagem ?? 'Erro ao carregar perfil.'))
      .finally(() => setLoading(false));
  }, []);

  const handleAlterarEstado = async (id: number, novoEstado: any) => {
    const action = await dispatch(alterarEstadoAnuncioThunk({ id, estado: novoEstado }));
    if (alterarEstadoAnuncioThunk.fulfilled.match(action)) {
      // Atualiza a lista localmente para refletir na tela sem recarregar
      setDados((prev) => {
        if (!prev) return prev;
        return {
          ...prev,
          anuncios: prev.anuncios.map((a) => a.id === id ? { ...a, estado: novoEstado } : a)
        };
      });
    }
  };

  if (loading) return <p style={{ padding: 20, color: '#fff', backgroundColor: '#1a0b2e', minHeight: '100vh' }}>Carregando...</p>;
  if (erro) return <p style={{ padding: 20, color: 'red', backgroundColor: '#1a0b2e', minHeight: '100vh' }}>{erro}</p>;
  if (!dados) return null;

  const { usuario, anuncios } = dados;

  return (
    <div className={styles.container}>
      <div className={styles.perfilHeader}>
        <img
          src={usuario.fotoUrl ?? 'https://via.placeholder.com/150/2d144b/d4af37?text=Sem+Foto'}
          alt={usuario.nome}
          className={styles.avatar}
        />
        <div className={styles.infoUsuario}>
          <h2>{usuario.nome}</h2>
          <p><strong>E-mail:</strong> {usuario.email}</p>
          <p>
            <strong>Curso:</strong>{' '}
            {usuario.curso ? (typeof usuario.curso === 'object' ? usuario.curso.nome : usuario.curso) : '—'}
          </p>
          <p><strong>Contato:</strong> {usuario.telefone ?? 'Não informado'}</p>
          
          <Link to="/perfil/editar">
            <button className={styles.btnEditar}>Editar Perfil</button>
          </Link>
        </div>
      </div>

      <h2 className={styles.tituloSecao}>Meus Anúncios</h2>
      
      {anuncios.length === 0 ? (
        <p style={{ color: '#b8a6c9' }}>Nenhum anúncio cadastrado.</p>
      ) : (
        <div className={styles.gridAnuncios}>
          {anuncios.map((a) => (
            <CardMeuAnuncio 
              key={a.id} 
              anuncio={a} 
              onAlterarEstado={handleAlterarEstado} 
            />
          ))}
        </div>
      )}
    </div>
  );
}