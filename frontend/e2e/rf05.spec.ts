import { expect, test } from '@playwright/test';

const baseURL = process.env.RF05_BASE_URL ?? 'http://localhost:5173';
const email = process.env.RF05_TEST_EMAIL;
const senha = process.env.RF05_TEST_SENHA;
const id = process.env.RF05_ANUNCIO_ID;

test('RF05 — adicionar, consultar após recarregar e remover', async ({ page }) => {
  test.skip(!email || !senha || !id, 'Informe RF05_TEST_EMAIL, RF05_TEST_SENHA e RF05_ANUNCIO_ID.');
  await page.goto(`${baseURL}/login`);
  await page.getByPlaceholder('seu.nome@academico.ifpb.edu.br').fill(email!);
  await page.getByPlaceholder('Digite sua senha').fill(senha!);
  await page.getByRole('button', { name: /Entrar na plataforma/i }).click();
  await expect(page).toHaveURL(/\/vendas/);
  await page.goto(`${baseURL}/anuncios/${id}`);
  const adicionar = page.getByRole('button', { name: /Tenho interesse/i });
  await expect(adicionar).toBeEnabled(); // conta de teste; anúncio ativo de OUTRO estudante e ainda não salvo
  const titulo = await page.locator('main h1').innerText();
  await adicionar.click();
  await expect(page.getByRole('button', { name: /Remover interesse/i })).toBeEnabled();
  await page.getByRole('link', { name: 'Meus interesses' }).click();
  const card = page.getByRole('article').filter({ has: page.getByRole('heading', { name: titulo, exact: true }) });
  await expect(card).toBeVisible();
  await page.reload();
  await expect(card).toBeVisible();
  await card.getByRole('button', { name: /Remover interesse:/i }).click();
  await expect(card).toHaveCount(0);
});
