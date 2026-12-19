import { createAsyncThunk, createSlice, isAnyOf } from '@reduxjs/toolkit';
import type { Usuario } from '../../types';
import type { Interesse } from '../../types/interesse';
import * as interessesApi from '../../api/interesses';
import { logout, loginThunk, loginAdminThunk, restaurarSessaoThunk } from './authSlice';

type Operacao = 'carregar' | 'adicionar' | 'remover';

interface InteressesState {
  itens: Interesse[];
  carregado: boolean;
  loading: boolean;
  error: string | null;
  operacao: Operacao | null;
  requestId: string | null;
}

const initialState: InteressesState = {
  itens: [], carregado: false, loading: false, error: null,
  operacao: null, requestId: null,
};

// Estado mínimo necessário, evitando dependência circular com store/index.ts.
interface EstadoRaiz {
  auth: { token: string | null; usuario: Usuario | null };
  interesses: InteressesState;
}
type ThunkConfig = { state: EstadoRaiz; rejectValue: string };

function podeConsultar(state: EstadoRaiz) {
  return Boolean(state.auth.token && state.auth.usuario?.papel === 'estudante' && !state.interesses.loading);
}

export const carregarInteressesThunk = createAsyncThunk<Interesse[], void, ThunkConfig>(
  'interesses/carregar',
  async (_, { rejectWithValue, signal }) => {
    try {
      return await interessesApi.listarInteresses(signal);
    } catch (erro) {
      return rejectWithValue(interessesApi.mensagemInteresses(erro));
    }
  },
  { condition: (_, { getState }) => podeConsultar(getState()) },
);

export const adicionarInteresseThunk = createAsyncThunk<Interesse[], number, ThunkConfig>(
  'interesses/adicionar',
  async (id, { getState, rejectWithValue, signal }) => {
    const token = getState().auth.token;
    try {
      await interessesApi.adicionarInteresse(id, signal);
      if (token !== getState().auth.token) return rejectWithValue('Sessão alterada.');
      return await interessesApi.listarInteresses(signal);
    } catch (erro) {
      return rejectWithValue(interessesApi.mensagemInteresses(erro));
    }
  },
  { condition: (id, { getState }) => {
    const state = getState();
    return podeConsultar(state) && state.interesses.carregado &&
      !state.interesses.itens.some(i => i.anuncio.id === id);
  } },
);

export const removerInteresseThunk = createAsyncThunk<Interesse[], number, ThunkConfig>(
  'interesses/remover',
  async (id, { getState, rejectWithValue, signal }) => {
    const token = getState().auth.token;
    try {
      await interessesApi.removerInteresse(id, signal);
      if (token !== getState().auth.token) return rejectWithValue('Sessão alterada.');
      return await interessesApi.listarInteresses(signal);
    } catch (erro) {
      return rejectWithValue(interessesApi.mensagemInteresses(erro));
    }
  },
  { condition: (id, { getState }) => {
    const state = getState();
    return podeConsultar(state) && state.interesses.carregado &&
      state.interesses.itens.some(i => i.anuncio.id === id);
  } },
);

const interessesSlice = createSlice({
  name: 'interesses',
  initialState,
  reducers: {},
  extraReducers: builder => {
    function iniciar(state: InteressesState, requestId: string, operacao: Operacao) {
      state.loading = true;
      state.error = null;
      state.operacao = operacao;
      state.requestId = requestId;
    }
    builder
      .addCase(carregarInteressesThunk.pending, (s, a) => iniciar(s, a.meta.requestId, 'carregar'))
      .addCase(adicionarInteresseThunk.pending, (s, a) => iniciar(s, a.meta.requestId, 'adicionar'))
      .addCase(removerInteresseThunk.pending, (s, a) => iniciar(s, a.meta.requestId, 'remover'))
      .addCase(logout, () => initialState)
      .addCase(loginThunk.fulfilled, () => initialState)
      .addCase(loginAdminThunk.fulfilled, () => initialState)
      .addCase(restaurarSessaoThunk.rejected, () => initialState)
      .addMatcher(
        isAnyOf(carregarInteressesThunk.fulfilled, adicionarInteresseThunk.fulfilled, removerInteresseThunk.fulfilled),
        (s, a) => {
          if (s.requestId !== a.meta.requestId) return;
          s.itens = a.payload;
          s.carregado = true;
          s.loading = false;
          s.operacao = null;
          s.requestId = null;
        },
      )
      .addMatcher(
        isAnyOf(carregarInteressesThunk.rejected, adicionarInteresseThunk.rejected, removerInteresseThunk.rejected),
        (s, a) => {
          if (s.requestId !== a.meta.requestId) return;
          s.loading = false;
          s.carregado = false; // antes de qualquer nova alteração, reconciliar com a API
          s.error = a.payload ?? 'Não foi possível confirmar a operação. Atualize a lista.';
          s.operacao = null;
          s.requestId = null;
        },
      );
  },
});

export const selecionarInteresse = (state: EstadoRaiz, id: number) =>
  state.interesses.itens.some(i => i.anuncio.id === id);

export default interessesSlice.reducer;
