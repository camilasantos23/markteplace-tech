import { useEffect, useRef, useState, type FormEvent, type ChangeEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../store';
import { criarAnuncioThunk } from '../store/slices/anunciosSlice';
import { listarCategorias } from '../api/anunciosBusca';
import type { Categoria, Modalidade, EstadoConservacao } from '../types';
import styles from './AnuncioNovo.module.css';

interface FotoLocal {
  arquivo: File;
  preview: string;
}

export default function AnuncioNovo() {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { loading, error } = useAppSelector((state) => state.anuncios);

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

  useEffect(() => {
    listarCategorias()
      .then(setCategorias)
      .catch(() => setErroLocal('Não foi possível carregar as categorias.'));
  }, []);

  function adicionarFotos(event: ChangeEvent<HTMLInputElement>){
    const arquivos = Array.from(event.target.files ?? []);
    const restantes = 10 - fotos.length;

    if (restantes <= 0) {
      setErroLocal('Você já adicionou o limite de 10 fotos.');
      event.target.value = '';
      return;
    }

    const selecionados = arquivos.slice(0, restantes);

    if (arquivos.length > restantes) {
      setErroLocal(`Você pode adicionar mais ${restantes} foto(s).`);
    } else {
      setErroLocal('');
    }

    const novasFotos = selecionados.map((arquivo) => ({
      arquivo,
      preview: URL.createObjectURL(arquivo),
    }));

    setFotos((atuais) => [...atuais, ...novasFotos]);
    event.target.value = '';
  }

  function removerFoto(index: number) {
    URL.revokeObjectURL(fotos[index].preview);

    setFotos((atuais) => atuais.filter((_, i) => i !== index));

    if (index === capaIndex) {
      setCapaIndex(0);
    } else if (index < capaIndex) {
      setCapaIndex((atual) => atual - 1);
    }
  }

  async function publicar(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErroLocal('');

    if (!categoriaId) {
      setErroLocal('Selecione uma categoria.');
      return;
    }

    if (fotos.length === 0) {
      setErroLocal('Adicione pelo menos uma foto do produto.');
      return;
    }

    if (modalidade === 'venda' && (!preco || Number(preco) <= 0)) {
      setErroLocal('Informe um preço válido para o produto.');
      return;
    }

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

    fotos.forEach((foto) => {
      formData.append('fotos', foto.arquivo);
    });

    formData.append('capaIndice', String(capaIndex));

    const resultado = await dispatch(criarAnuncioThunk(formData));

    if (criarAnuncioThunk.fulfilled.match(resultado)) {
      navigate(`/anuncios/${resultado.payload.id}`);
    }
  }

  useEffect(() => {
    return () => {
      fotosRef.current.forEach((foto) => URL.revokeObjectURL(foto.preview));
    };
  }, []);

  return (
    <main className={styles.pagina}>
      <header className={styles.cabecalho}>
        <p className={styles.eyebrow}>MARKETPLACE IFPB · TECNOLOGIA</p>
        <h1>Criar anúncio</h1>
        <p className={styles.subtitulo}>
          Compartilhe seu equipamento com a comunidade do IFPB.
        </p>
      </header>

      <form className={styles.formulario} onSubmit={publicar}>
        {/* Coluna principal: informações do produto */}
        <div className={styles.colunaPrincipal}>
          <section className={styles.secao}>
            <div className={styles.secaoTitulo}>
              <span className={styles.numero}>01</span>
              <div>
                <h2>Informações do produto</h2>
                <p>Descreva o equipamento que deseja anunciar.</p>
              </div>
            </div>

            <label className={styles.campo}>
              Título do anúncio
              <input
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                maxLength={100}
                placeholder="Ex.: Teclado mecânico Redragon"
                required
              />
            </label>

            <label className={styles.campo}>
              Descrição
              <textarea
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                rows={5}
                maxLength={2000}
                placeholder="Descreva as características, funcionamento e detalhes do produto..."
                required
              />
              <span className={styles.contador}>{descricao.length}/2000</span>
            </label>

            <div className={styles.duasColunas}>
              <label className={styles.campo}>
                Modalidade
                <select
                  value={modalidade}
                  onChange={(e) => {
                    setModalidade(e.target.value as Modalidade);
                    setPreco('');
                  }}
                >
                  <option value="venda">Venda</option>
                  <option value="doacao">Doação</option>
                </select>
              </label>

              {modalidade === 'venda' && (
                <label className={styles.campo}>
                  Preço (R$)
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={preco}
                    onChange={(e) => setPreco(e.target.value)}
                    placeholder="0,00"
                    required
                  />
                </label>
              )}
            </div>

            <div className={styles.duasColunas}>
              <label className={styles.campo}>
                Categoria
                <select
                  value={categoriaId}
                  onChange={(e) => setCategoriaId(e.target.value)}
                  required
                >
                  <option value="">Selecione uma categoria</option>
                  {categorias.map((categoria) => (
                    <option key={categoria.id} value={categoria.id}>
                      {categoria.nome}
                    </option>
                  ))}
                </select>
              </label>

              <label className={styles.campo}>
                Estado de conservação
                <select
                  value={conservacao}
                  onChange={(e) =>
                    setConservacao(e.target.value as EstadoConservacao)
                  }
                >
                  <option value="novo">Novo</option>
                  <option value="seminovo">Seminovo</option>
                  <option value="usado">Usado</option>
                </select>
              </label>
            </div>

            <label className={styles.campo}>
              Local de entrega
              <input
                value={localEntrega}
                onChange={(e) => setLocalEntrega(e.target.value)}
                maxLength={200}
                placeholder="Ex.: Campus Cajazeiras - IFPB"
                required
              />
            </label>
          </section>
        </div>

        {/* Coluna lateral: fotos + ações */}
        <aside className={styles.lateral}>
          <section className={styles.secao}>
            <div className={styles.secaoTitulo}>
              <span className={styles.numero}>02</span>
              <div>
                <h2>Fotos do produto</h2>
                <p>Adicione fotos para apresentar melhor o seu anúncio.</p>
              </div>
            </div>

            <div className={styles.upload}>
              <label className={styles.uploadLabel}>
                <span className={styles.uploadIcon}>＋</span>
                <strong>Adicionar fotos</strong>
                <span>PNG, JPG ou WEBP · Até 10 imagens</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  multiple
                  onChange={adicionarFotos}
                  disabled={fotos.length >= 10}
                />
              </label>
            </div>

            {fotos.length > 0 && (
              <div className={styles.gradeFotos}>
                {fotos.map((foto, index) => (
                  <div className={styles.fotoItem} key={`${foto.arquivo.name}-${index}`}>
                    <img src={foto.preview} alt={`Foto ${index + 1} do produto`} />

                    {index === capaIndex && (
                      <span className={styles.capa}>Foto de capa</span>
                    )}

                    <div className={styles.acoesFoto}>
                      <button
                        type="button"
                        onClick={() => setCapaIndex(index)}
                        disabled={index === capaIndex}
                      >
                        {index === capaIndex ? 'Capa selecionada' : 'Definir capa'}
                      </button>
                      <button
                        type="button"
                        className={styles.remover}
                        onClick={() => removerFoto(index)}
                        aria-label={`Remover foto ${index + 1}`}
                      >
                        ×
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <p className={styles.quantidadeFotos}>
              {fotos.length} de 10 fotos adicionadas
            </p>
          </section>

          {(erroLocal || error) && (
            <div className={styles.erro} role="alert">
              {erroLocal || error}
            </div>
          )}

          <footer className={styles.footer}>
            <button
              type="button"
              className={styles.cancelar}
              onClick={() => navigate(-1)}
            >
              Cancelar
            </button>

            <button
              type="submit"
              className={styles.publicar}
              disabled={loading}
            >
              {loading ? 'Publicando...' : 'Publicar anúncio'}
            </button>
          </footer>
        </aside>
      </form>
    </main>
  );
}