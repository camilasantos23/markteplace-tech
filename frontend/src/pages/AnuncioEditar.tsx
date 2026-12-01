import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { buscarAnuncioThunk, editarAnuncioThunk, limparAnuncio } from '../store/slices/anunciosSlice';
import { listarCategorias } from '../api/anunciosBusca';
import type { Categoria, Modalidade, EstadoConservacao, FotoAnuncio } from '../types';
import styles from './AnuncioNovo.module.css'; 

interface FotoLocal {
  id?: number;
  url?: string; 
  arquivo?: File; 
  preview: string;
}

export default function AnuncioEditar() {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { atual: anuncio, loading: loadingAnuncio } = useAppSelector((state) => state.anuncios);

  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [modalidade, setModalidade] = useState<Modalidade>('venda');
  const [preco, setPreco] = useState('');
  const [conservacao, setConservacao] = useState<EstadoConservacao>('seminovo');
  const [categoriaId, setCategoriaId] = useState('');
  const [localEntrega, setLocalEntrega] = useState('');
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  
  const [fotos, setFotos] = useState<FotoLocal[]>([]);
  const fotosRef = useRef(fotos);
  fotosRef.current = fotos;
  
  const [capaIndex, setCapaIndex] = useState(0);
  const [erroLocal, setErroLocal] = useState('');
  const [salvando, setSalvando] = useState(false);

  useEffect(() => {
    if (id) dispatch(buscarAnuncioThunk(Number(id)));
    listarCategorias()
      .then(setCategorias)
      .catch(() => setErroLocal('Não foi possível carregar as categorias.'));
      
    return () => { dispatch(limparAnuncio()); };
  }, [id, dispatch]);

  useEffect(() => {
    if (anuncio) {
      setTitulo(anuncio.titulo);
      setDescricao(anuncio.descricao);
      setModalidade(anuncio.modalidade);
      setPreco(anuncio.precoCentavos ? (anuncio.precoCentavos / 100).toString() : '');
      setConservacao(anuncio.estadoConservacao);
      setCategoriaId(String(anuncio.categoria.id));
      setLocalEntrega(anuncio.localEntrega);
      const fotosFormatadas = anuncio.fotos.map(f => ({ id: f.id, url: f.url, preview: f.url }));
      setFotos(fotosFormatadas);
      const indexCapa = anuncio.fotos.findIndex(f => f.capa);
      setCapaIndex(indexCapa >= 0 ? indexCapa : 0);
    }
  }, [anuncio]);

  function adicionarFotos(event: ChangeEvent<HTMLInputElement>) {
    const arquivos = Array.from(event.target.files ?? []);
    const restantes = 10 - fotos.length;
    if (restantes <= 0) {
      setErroLocal('Você já adicionou o limite de 10 fotos.');
      return;
    }
    const selecionados = arquivos.slice(0, restantes);
    const novasFotos = selecionados.map((arquivo) => ({
      arquivo,
      preview: URL.createObjectURL(arquivo),
    }));
    setFotos((atuais) => [...atuais, ...novasFotos]);
    event.target.value = '';
  }

  function removerFoto(index: number) {
    const foto = fotos[index];
    if (foto.arquivo) URL.revokeObjectURL(foto.preview);
    setFotos((atuais) => atuais.filter((_, i) => i !== index));
    if (index === capaIndex) setCapaIndex(0);
    else if (index < capaIndex) setCapaIndex((atual) => atual - 1);
  }

  async function salvar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErroLocal('');
    setSalvando(true);

    try {
      const formData = new FormData();
      formData.append('titulo', titulo.trim());
      formData.append('descricao', descricao.trim());
      formData.append('modalidade', modalidade);
      formData.append('estadoConservacao', conservacao);
      formData.append('categoriaId', String(Number(categoriaId)));
      formData.append('localEntrega', localEntrega.trim());
      
      if (modalidade === 'venda') {
        formData.append('preco', preco.trim().replace(',', '.'));
      }

      // Envia as fotos novas
      fotos.forEach((foto) => {
        if (foto.arquivo) formData.append('fotos', foto.arquivo);
      });
      
      formData.append('capaIndice', String(capaIndex));
      const action = await dispatch(editarAnuncioThunk({ id: Number(id), form: formData }));
      
      if (editarAnuncioThunk.fulfilled.match(action)) {
        navigate(`/anuncios/${id}`);
      } else {
        setErroLocal('Erro ao salvar o anúncio.');
      }
    } catch (err) {
      setErroLocal('Erro inesperado ao salvar.');
    } finally {
      setSalvando(false);
    }
  }

  if (loadingAnuncio || !anuncio) return <p style={{ padding: 40, textAlign: 'center' }}>Carregando dados do anúncio...</p>;

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecalho}>
        <p className={styles.eyebrow}>MARKETPLACE IFPB · TECNOLOGIA</p>
        <h1>Editar anúncio</h1>
        <p className={styles.subtitulo}>Atualize as informações e as fotos do seu produto.</p>
      </header>

      <form className={styles.formulario} onSubmit={salvar}>
        <div className={styles.colunaPrincipal}>
          <section className={styles.secao}>
            <div className={styles.secaoTitulo}>
              <span className={styles.numero}>01</span>
              <div><h2>Informações do produto</h2></div>
            </div>

            <label className={styles.campo}>
              Título do anúncio
              <input value={titulo} onChange={(e) => setTitulo(e.target.value)} maxLength={100} required />
            </label>

            <label className={styles.campo}>
              Descrição
              <textarea value={descricao} onChange={(e) => setDescricao(e.target.value)} rows={5} maxLength={2000} required />
            </label>

            <div className={styles.duasColunas}>
              <label className={styles.campo}>
                Modalidade
                <select value={modalidade} onChange={(e) => { setModalidade(e.target.value as Modalidade); setPreco(''); }}>
                  <option value="venda">Venda</option>
                  <option value="doacao">Doação</option>
                </select>
              </label>

              {modalidade === 'venda' && (
                <label className={styles.campo}>
                  Preço (R$)
                  <input type="number" min="0.01" step="0.01" value={preco} onChange={(e) => setPreco(e.target.value)} required />
                </label>
              )}
            </div>

            <div className={styles.duasColunas}>
              <label className={styles.campo}>
                Categoria
                <select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)} required>
                  {categorias.map((c) => <option key={c.id} value={c.id}>{c.nome}</option>)}
                </select>
              </label>

              <label className={styles.campo}>
                Estado de conservação
                <select value={conservacao} onChange={(e) => setConservacao(e.target.value as EstadoConservacao)}>
                  <option value="novo">Novo</option>
                  <option value="seminovo">Seminovo</option>
                  <option value="usado">Usado</option>
                </select>
              </label>
            </div>

            <label className={styles.campo}>
              Local de entrega
              <input value={localEntrega} onChange={(e) => setLocalEntrega(e.target.value)} maxLength={200} required />
            </label>
          </section>
        </div>

        <aside className={styles.lateral}>
          <section className={styles.secao}>
            <div className={styles.secaoTitulo}>
              <span className={styles.numero}>02</span>
              <div><h2>Fotos do produto</h2></div>
            </div>

            <div className={styles.upload}>
              <label className={styles.uploadLabel}>
                <span className={styles.uploadIcon}>＋</span>
                <strong>Adicionar novas fotos</strong>
                <input type="file" accept="image/*" multiple onChange={adicionarFotos} disabled={fotos.length >= 10} />
              </label>
            </div>

            {fotos.length > 0 && (
              <div className={styles.gradeFotos}>
                {fotos.map((foto, index) => (
                  <div className={styles.fotoItem} key={foto.id ?? index}>
                    <img src={foto.preview} alt="Foto do produto" />
                    {index === capaIndex && <span className={styles.capa}>Capa</span>}
                    <div className={styles.acoesFoto}>
                      <button type="button" onClick={() => setCapaIndex(index)} disabled={index === capaIndex}>Definir capa</button>
                      <button type="button" className={styles.remover} onClick={() => removerFoto(index)}>×</button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>

          {erroLocal && <div className={styles.erro} role="alert">{erroLocal}</div>}

          <footer className={styles.footer}>
            <button type="button" className={styles.cancelar} onClick={() => navigate(-1)}>Cancelar</button>
            <button type="submit" className={styles.publicar} disabled={salvando}>
              {salvando ? 'Salvando...' : 'Salvar alterações'}
            </button>
          </footer>
        </aside>
      </form>
    </main>
  );
}