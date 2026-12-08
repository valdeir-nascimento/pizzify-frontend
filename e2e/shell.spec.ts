import { test, expect } from '@playwright/test';

/**
 * Jornadas no shell (US4): navegação entre superfícies, carregamento sob demanda,
 * not-found e preservação do tema.
 */
test.describe('Shell e superfícies', () => {
  test('superfície do Cliente carrega a home e navega para o exemplo', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Bem-vindo à Pizzify' })).toBeVisible();

    await page.getByRole('link', { name: 'Exemplo' }).first().click();
    await expect(page).toHaveURL(/\/exemplo$/);
    await expect(page.getByRole('heading', { name: 'Domínio-exemplo' })).toBeVisible();
  });

  test('rota inválida mostra a página not-found dentro do layout', async ({ page }) => {
    await page.goto('/rota-que-nao-existe');
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();
    // O cabeçalho do layout permanece visível (not-found dentro do layout).
    await expect(page.getByRole('link', { name: 'Pizzify' })).toBeVisible();
  });

  test('o tema é preservado ao navegar entre páginas', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: /tema/i }).click();
    const theme = await page.evaluate(() => document.documentElement.getAttribute('data-theme'));
    expect(theme).toBe('dark');

    await page.getByRole('link', { name: 'UI Kit' }).first().click();
    const themeAfter = await page.evaluate(() =>
      document.documentElement.getAttribute('data-theme'),
    );
    expect(themeAfter).toBe('dark');
  });

  test('a superfície do Painel exige sessão com papel de equipe', async ({ page }) => {
    // Sem sessão: o conteúdo do painel NÃO aparece (o guard bloqueia e cai no not-found).
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Visão geral' })).toHaveCount(0);
    await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible();

    // Com sessão de administrador (semeada no localStorage da origem): o painel abre.
    await page.evaluate(() => {
      localStorage.setItem(
        'pizzify.session',
        JSON.stringify({ token: 't', principal: { subject: 'admin', roles: ['ADMINISTRADOR'] } }),
      );
    });
    await page.goto('/admin');
    await expect(page.getByRole('heading', { name: 'Visão geral' })).toBeVisible();
  });
});
