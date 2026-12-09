# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: customer-account.spec.ts >> Minha conta (US4) >> cliente sem vínculo cria o cadastro e passa a ver/editar
- Location: e2e\customer-account.spec.ts:49:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Salvar' })
    - locator resolved to <button type="submit" _ngcontent-ng-c748255314="" class="pz-btn pz-btn--md pz-btn--primary">…</button>
  - attempting click action
    - waiting for element to be visible, enabled and stable
    - element is not stable
  - retrying click action
    - waiting for element to be visible, enabled and stable
  - element was detached from the DOM, retrying

```

# Page snapshot

```yaml
- generic [ref=f1e4]:
  - generic [ref=f1e6]:
    - generic [ref=f1e7]: 🍕
    - generic [ref=f1e8]: pizzify
  - generic [ref=f1e10]:
    - generic [ref=f1e11]:
      - heading "Que bom te ver de novo" [level=1] [ref=f1e12]
      - paragraph [ref=f1e13]: Entre para pedir, acompanhar entregas ou gerenciar a loja.
    - tablist "Entrar ou criar conta" [ref=f1e14]:
      - tab "Entrar" [selected] [ref=f1e15] [cursor=pointer]
      - tab "Criar conta" [ref=f1e16] [cursor=pointer]
    - generic [ref=f1e18]:
      - generic [ref=f1e20]:
        - generic [ref=f1e21]: E-mail
        - textbox "E-mail" [ref=f1e22]:
          - /placeholder: ""
      - generic [ref=f1e24]:
        - generic [ref=f1e25]: Senha
        - textbox "Senha" [ref=f1e26]:
          - /placeholder: ""
      - button "Entrar" [ref=f1e29] [cursor=pointer]
    - paragraph [ref=f1e31]: Esqueceu a senha? Fale com a loja.
```

# Test source

```ts
  1  | import { test, expect, Page } from '@playwright/test';
  2  | 
  3  | /**
  4  |  * US4 — Autosserviço "minha conta" (cliente) em /minha-conta: sem vínculo local, completa o
  5  |  * cadastro (e-mail de login pré-preenchido) e passa a ver/editar os próprios dados.
  6  |  * Backend simulado por interceptação de rede.
  7  |  */
  8  | 
  9  | const LIST_PATH = /\/customers(\?.*)?$/;
  10 | const BY_ID_PATH = /\/customers\/[^/?]+(\?.*)?$/;
  11 | const SUBJECT = 'cliente@x.com';
  12 | 
  13 | function customer(name: string) {
  14 |     return {
  15 |         id: 'c-self',
  16 |         name,
  17 |         email: SUBJECT,
  18 |         phone: '11999998888',
  19 |         status: 'ACTIVE',
  20 |         createdAt: '2026-12-08T12:00:00Z',
  21 |         updatedAt: '2026-12-08T12:00:00Z',
  22 |         addresses: [
  23 |             {
  24 |                 id: 'addr-1',
  25 |                 street: 'Rua A',
  26 |                 number: '100',
  27 |                 complement: null,
  28 |                 district: 'Centro',
  29 |                 city: 'São Paulo',
  30 |                 state: 'SP',
  31 |                 zipCode: '01001000',
  32 |                 default: true,
  33 |             },
  34 |         ],
  35 |     };
  36 | }
  37 | 
  38 | async function seedSession(page: Page): Promise<void> {
  39 |     await page.goto('/acesso');
  40 |     await page.evaluate((subject) => {
  41 |         localStorage.setItem(
  42 |             'pizzify.session',
  43 |             JSON.stringify({ token: 't', principal: { subject, roles: ['CLIENTE'] } }),
  44 |         );
  45 |     }, SUBJECT);
  46 | }
  47 | 
  48 | test.describe('Minha conta (US4)', () => {
  49 |     test('cliente sem vínculo cria o cadastro e passa a ver/editar', async ({ page }) => {
  50 |         await page.route(LIST_PATH, (route) =>
  51 |             route.request().method() === 'POST'
  52 |                 ? route.fulfill({
  53 |                       status: 201,
  54 |                       contentType: 'application/json',
  55 |                       body: JSON.stringify(customer('Cliente Fulano')),
  56 |                   })
  57 |                 : route.continue(),
  58 |         );
  59 |         await page.route(BY_ID_PATH, (route) =>
  60 |             route.request().method() === 'PUT'
  61 |                 ? route.fulfill({
  62 |                       status: 200,
  63 |                       contentType: 'application/json',
  64 |                       body: JSON.stringify(customer('Cliente Fulano Jr')),
  65 |                   })
  66 |                 : route.continue(),
  67 |         );
  68 |         await seedSession(page);
  69 | 
  70 |         await page.goto('/minha-conta');
  71 |         await expect(page.getByRole('heading', { name: 'Complete seu cadastro' })).toBeVisible();
  72 |         await expect(page.getByLabel('E-mail')).toHaveValue(SUBJECT);
  73 | 
  74 |         await page.getByLabel('Nome').fill('Cliente Fulano');
  75 |         await page.getByLabel('Telefone').fill('11999998888');
  76 |         await page.getByLabel('Rua').fill('Rua A');
  77 |         await page.getByLabel('Número').fill('100');
  78 |         await page.getByLabel('Bairro').fill('Centro');
  79 |         await page.getByLabel('Cidade').fill('São Paulo');
  80 |         await page.getByLabel('UF').fill('SP');
  81 |         await page.getByLabel('CEP').fill('01001000');
  82 |         await page.getByRole('button', { name: 'Criar cadastro' }).click();
  83 | 
  84 |         await expect(page.getByText('Cadastro criado.')).toBeVisible();
  85 |         await expect(page.getByRole('heading', { name: 'Minha conta' })).toBeVisible();
  86 | 
  87 |         // Agora em modo "ver": edita o próprio nome.
  88 |         await page.getByLabel('Nome').fill('Cliente Fulano Jr');
> 89 |         await page.getByRole('button', { name: 'Salvar' }).click();
     |                                                            ^ Error: locator.click: Test timeout of 30000ms exceeded.
  90 |         await expect(page.getByText('Dados atualizados.')).toBeVisible();
  91 |     });
  92 | });
  93 | 
```