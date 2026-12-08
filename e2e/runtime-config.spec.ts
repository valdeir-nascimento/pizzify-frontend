import { test, expect } from '@playwright/test';

/**
 * Configuração por ambiente em runtime (US5): trocar `assets/config.json` (apiBaseUrl)
 * muda o endereço da API SEM rebuild. Aqui interceptamos o config.json e provamos que a
 * chamada do domínio-exemplo sai para o endereço configurado.
 */
test('o apiBaseUrl do config.json direciona as chamadas da API sem rebuild', async ({ page }) => {
  const customBase = 'https://api-de-teste.example.com';

  // Troca o config em runtime (equivale a trocar o arquivo no deploy).
  await page.route('**/assets/config.json', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        apiBaseUrl: customBase,
        environmentName: 'e2e',
        requestTimeoutMs: 5000,
        featureFlags: {},
      }),
    }),
  );

  // O backend simulado no endereço customizado responde ao POST do exemplo.
  let calledUrl = '';
  await page.route(`${customBase}/examples`, (route) => {
    calledUrl = route.request().url();
    return route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ id: 'e2e-1', name: 'Calabresa', active: true }),
    });
  });

  await page.goto('/exemplo');
  await page.getByLabel('Nome').fill('Calabresa');
  await page.getByRole('button', { name: 'Criar' }).click();

  // Toast de sucesso confirma que a chamada foi ao endereço configurado.
  await expect(page.getByText('Exemplo criado')).toBeVisible();
  expect(calledUrl).toContain(customBase);
});
