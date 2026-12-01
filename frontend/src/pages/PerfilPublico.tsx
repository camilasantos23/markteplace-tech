import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getPerfilUsuario, type PerfilDetalhe } from '../api/perfil';
import CardAnuncio from '../components/anuncios/CardAnuncio';
import styles from './PerfilPublico.module.css';

export default function PerfilPublico() {
  const { id } = useParams<{ id: string }>();
  const [dados, setDados] = useState<PerfilDetalhe | null>(null);
  const [loading, setLoading] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    const idNum = Number(id);
    if (!id || Number.isNaN(idNum)) {
      setErro('ID de usuário inválido.');
      setLoading(false);
      return;
    }

    let cancelado = false;
    setLoading(true);
    setErro(null);

    getPerfilUsuario(idNum)
      .then((data) => { if (!cancelado) setDados(data); })
      .catch((err) => {
        if (!cancelado) {
          setErro(err.response?.status === 404 ? 'Usuário não encontrado.' : err.response?.data?.mensagem ?? 'Erro ao carregar perfil.');
        }
      })
      .finally(() => { if (!cancelado) setLoading(false); });

    return () => { cancelado = true; };
  }, [id]);

  if (loading) return <p style={{ padding: 40, textAlign: 'center' }}>Carregando perfil...</p>;
  if (erro) return <p style={{ padding: 40, textAlign: 'center', color: 'red' }}>{erro}</p>;
  if (!dados) return null;

  const { usuario, anuncios } = dados;
  const anunciosAtivos = anuncios.filter((a) => a.estado === 'ativo');

  return (
    <div className={styles.container}>
      <div className={styles.headerCard}>
        <img
          src={usuario.fotoUrl ?? 'https://via.placeholder.com/150'}
          alt={usuario.nome}
          className={styles.avatar}
        />
        <div className={styles.info}>
          <h2>{usuario.nome}</h2>
          <p>
            <strong>Curso:</strong>{' '}
            {typeof usuario.curso === 'object' && usuario.curso !== null ? usuario.curso.nome : usuario.curso ?? '—'}
          </p>
          <p><strong>Contato:</strong> {usuario.telefone ?? 'Não informado'}</p>
        </div>
      </div>

      <hr className={styles.divisor} />

      <h2 className={styles.tituloSecao}>Anúncios ativos de {usuario.nome}</h2>
      
      {anunciosAtivos.length === 0 ? (
        <div className={styles.vazio}>
          <p>Este estudante não possui anúncios ativos no momento.</p>
        </div>
      ) : (
        <div className={styles.grid}>
          {anunciosAtivos.map((a) => (
            <CardAnuncio 
              key={a.id} 
              anuncio={{
                id: a.id,
                titulo: a.titulo,
                modalidade: a.modalidade,
                preco: a.precoCentavos ? a.precoCentavos / 100 : null,
                estado: a.estado,
                estadoConservacao: a.estadoConservacao,
                categoria: a.categoria,
                capaUrl: a.fotos?.find(f => f.capa)?.url ?? a.fotos?.[0]?.url ?? '',
                anunciante: { id: usuario.id, nome: usuario.nome },
                publicadoEm: a.criadoEm
              }} 
            />
          ))}
        </div>
      )}
    </div>
  );
}