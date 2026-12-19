import { afterEach, describe, expect, it, vi } from 'vitest';
import { configureStore } from '@reduxjs/toolkit';
import * as api from '../src/api/interesses';
import type { Usuario } from '../src/types';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import BotaoInteresse from '../src/components/interesses/BotaoInteresse';
import CardInteresse from '../src/components/interesses/CardInteresse';
import reducer, { carregarInteressesThunk, adicionarInteresseThunk, removerInteresseThunk } from '../src/store/slices/interessesSlice';
import { logout } from '../src/store/slices/authSlice';
import type { Interesse } from '../src/types/interesse';

const exemplo: Interesse = {
  anuncio: { id: 3, titulo: 'Mouse gamer', modalidade: 'venda', preco: 80, capaUrl: null },
  estadoAoAdicionar: 'ativo', estadoAtual: 'ativo', removido: false,
};

afterEach(() => { cleanup(); vi.restoreAllMocks(); });

describe('RF05 — Redux', () => {
  it('controla carregamento e salva a lista recebida', () => {
    const pendente = reducer(undefined, carregarInteressesThunk.pending('1', undefined));
    expect(pendente.loading).toBe(true);
    const pronto = reducer(pendente, carregarInteressesThunk.fulfilled([exemplo], '1', undefined));
    expect(pronto.itens).toEqual([exemplo]);
    expect(pronto.loading).toBe(false);
    expect(pronto.carregado).toBe(true);
  });
  it('atualiza a lista após adicionar', () => {
    const pendente = reducer(undefined, adicionarInteresseThunk.pending('2', 3));
    const pronto = reducer(pendente, adicionarInteresseThunk.fulfilled([exemplo], '2', 3));
    expect(pronto.itens[0].anuncio.id).toBe(3);
  });
  it('atualiza a lista após remover', () => {
    const pendente = reducer(undefined, removerInteresseThunk.pending('3', 3));
    const pronto = reducer(pendente, removerInteresseThunk.fulfilled([], '3', 3));
    expect(pronto.itens).toEqual([]);
  });
  it('mostra falha e exige nova consulta antes de alterar', () => {
    const pendente = reducer(undefined, carregarInteressesThunk.pending('4', undefined));
    const falhou = reducer(pendente, carregarInteressesThunk.rejected(null, '4', undefined, 'Erro da API'));
    expect(falhou.error).toBe('Erro da API');
    expect(falhou.loading).toBe(false);
    expect(falhou.carregado).toBe(false);
  });
  it('limpa interesses no logout e ignora resposta de sessão antiga', () => {
    const pendente = reducer(undefined, carregarInteressesThunk.pending('5', undefined));
    const limpo = reducer(pendente, logout());
    const tardio = reducer(limpo, carregarInteressesThunk.fulfilled([exemplo], '5', undefined));
    expect(tardio.itens).toEqual([]);
    expect(tardio.carregado).toBe(false);
  });
});
describe('RF05 — interface', () => {
  it('permite clicar no botão Tenho interesse', () => {
    const onToggle = vi.fn();
    render(<BotaoInteresse adicionado={false} ocupado={false} onToggle={onToggle} />);
    fireEvent.click(screen.getByRole('button', { name: /tenho interesse/i }));
    expect(onToggle).toHaveBeenCalledTimes(1);
  });
  it('mostra Remover interesse quando já adicionado', () => {
    render(<BotaoInteresse adicionado ocupado={false} onToggle={vi.fn()} />);
    expect(screen.getByRole('button', { name: /remover interesse/i }).getAttribute('aria-pressed')).toBe('true');
  });
  it('impede ação enquanto indisponível', () => {
    const onToggle = vi.fn();
    render(<BotaoInteresse adicionado={false} ocupado={false} indisponivel onToggle={onToggle} />);
    const botao = screen.getByRole('button') as HTMLButtonElement;
    expect(botao.disabled).toBe(true);
    fireEvent.click(botao);
    expect(onToggle).not.toHaveBeenCalled();
  });
  it('indica mudança de estado', () => {
    render(<MemoryRouter><CardInteresse interesse={{ ...exemplo, estadoAtual: 'reservado' }} onRemover={vi.fn()} /></MemoryRouter>);
    expect(screen.getByText(/Estado alterado: Ativo → Reservado/)).toBeTruthy();
  });
  it('avisa remoção, desabilita navegação ao detalhe e permite retirar da lista', () => {
    const onRemover = vi.fn();
    render(<MemoryRouter><CardInteresse interesse={{ ...exemplo, removido: true, estadoAtual: null }} onRemover={onRemover} /></MemoryRouter>);
    expect(screen.getByText(/Este anúncio foi removido/)).toBeTruthy();
    expect(screen.queryByRole('link')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: /remover interesse: mouse gamer/i }));
    expect(onRemover).toHaveBeenCalledWith(3);
  });
});

describe('RF05 — thunks com API simulada', () => {
  function criarStore() {
    const usuario: Usuario = { id: 9, nome: 'Estudante de teste', email: 'teste@academico.ifpb.edu.br', curso: null, papel: 'estudante' };
    const auth = { usuario, token: 'token-de-teste' };
    return configureStore({ reducer: { auth: (s = auth) => s, interesses: reducer } });
  }
  it('carrega, adiciona e remove mediante confirmação da API', async () => {
    const listar = vi.spyOn(api, 'listarInteresses').mockResolvedValueOnce([]).mockResolvedValueOnce([exemplo]).mockResolvedValueOnce([]);
    const adicionar = vi.spyOn(api, 'adicionarInteresse').mockResolvedValue(undefined);
    const remover = vi.spyOn(api, 'removerInteresse').mockResolvedValue(undefined);
    const store = criarStore();
    await store.dispatch(carregarInteressesThunk()).unwrap();
    await store.dispatch(adicionarInteresseThunk(3)).unwrap();
    expect(adicionar).toHaveBeenCalledWith(3, expect.anything());
    expect(store.getState().interesses.itens).toEqual([exemplo]);
    await store.dispatch(removerInteresseThunk(3)).unwrap();
    expect(remover).toHaveBeenCalledWith(3, expect.anything());
    expect(store.getState().interesses.itens).toEqual([]);
    expect(listar).toHaveBeenCalledTimes(3);
  });
  it('não adiciona novamente anúncio presente na lista', async () => {
    vi.spyOn(api, 'listarInteresses').mockResolvedValue([exemplo]);
    const adicionar = vi.spyOn(api, 'adicionarInteresse').mockResolvedValue(undefined);
    const store = criarStore();
    await store.dispatch(carregarInteressesThunk()).unwrap();
    await store.dispatch(adicionarInteresseThunk(3));
    expect(adicionar).not.toHaveBeenCalled();
  });
});

describe('RF05 — contrato oficial da API', () => {
  const dto = {
    anuncio: {
      id: 3, titulo: 'Mouse gamer', modalidade: 'venda', preco: 80,
      capaUrl: '', estado: 'reservado', removido: false,
      motivoRemocao: null,
    },
    estadoAoAdicionar: 'ativo',
    adicionadoEm: '2026-12-19T12:00:00Z',
  };

  it('converte estado atual e remoção do AnuncioResumo para o Redux', async () => {
    const { api: client } = await import('../src/api/client');
    const get = vi.spyOn(client, 'get').mockResolvedValue({ data: [dto] });
    const lista = await api.listarInteresses();
    expect(get).toHaveBeenCalledWith('/interesses', { signal: undefined });
    expect(lista).toEqual([{ ...exemplo, estadoAtual: 'reservado' }]);
  });

  it('mantém o anúncio removido na lista sem expor seu motivo', async () => {
    const { api: client } = await import('../src/api/client');
    vi.spyOn(client, 'get').mockResolvedValue({
      data: [{ ...dto, anuncio: { ...dto.anuncio, removido: true, motivoRemocao: 'Motivo do dono' } }],
    });
    const [item] = await api.listarInteresses();
    expect(item.removido).toBe(true);
    expect(JSON.stringify(item)).not.toContain('Motivo do dono');
  });

  it('adiciona com PUT e remove com DELETE, ambos sem corpo', async () => {
    const { api: client } = await import('../src/api/client');
    const put = vi.spyOn(client, 'put').mockResolvedValue({ data: dto });
    const del = vi.spyOn(client, 'delete').mockResolvedValue({ status: 204 });
    await api.adicionarInteresse(3);
    await api.removerInteresse(3);
    expect(put).toHaveBeenCalledWith('/interesses/3', undefined, { signal: undefined });
    expect(del).toHaveBeenCalledWith('/interesses/3', { signal: undefined });
  });

  it('rejeita respostas que não correspondem à lista oficial', async () => {
    const { api: client } = await import('../src/api/client');
    vi.spyOn(client, 'get').mockResolvedValue({ data: { itens: [dto] } });
    await expect(api.listarInteresses()).rejects.toThrow('Formato de listagem');
  });
});
