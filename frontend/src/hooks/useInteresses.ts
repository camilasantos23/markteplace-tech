import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '../store';
import { carregarInteressesThunk } from '../store/slices/interessesSlice';

/** Carrega a lista ao abrir a página ou o detalhe, inclusive após restaurar sessão. */
export function useInteresses() {
  const dispatch = useAppDispatch();
  const { usuario, token } = useAppSelector(s => s.auth);
  const interesses = useAppSelector(s => s.interesses);
  const estudante = usuario?.papel === 'estudante';
  const usuarioId = usuario?.id;

  useEffect(() => {
    if (token && estudante && usuarioId !== undefined) dispatch(carregarInteressesThunk());
  }, [dispatch, token, estudante, usuarioId]);

  return { ...interesses, usuario, atualizar: () => dispatch(carregarInteressesThunk()) };
}
