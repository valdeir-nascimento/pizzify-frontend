# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: customer-admin-edit.spec.ts >> Clientes — edição e desativação (US3) >> equipe desativa o cliente (status reflete INATIVO)
- Location: e2e\customer-admin-edit.spec.ts:93:5

# Error details

```
Test timeout of 30000ms exceeded.
```

```
Error: locator.click: Test timeout of 30000ms exceeded.
Call log:
  - waiting for getByRole('button', { name: 'Desativar' })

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
  13  |         id: 'c1',
  14  |         name,
  15  |         email: 'maria@exemplo.com',
  16  |         phone: '11999998888',
  17  |         status,
  18  |         createdAt: '2026-12-08T12:00:00Z',
  19  |         updatedAt: '2026-12-08T12:00:00Z',
  20  |         addresses: [
  21  |             {
  22  |                 id: 'addr-1',
  23  |                 street: 'Rua A',
  24  |                 number: '100',
  25  |                 complement: null,
  26  |                 district: 'Centro',
  27  |                 city: 'São Paulo',
  28  |                 state: 'SP',
  29  |                 zipCode: '01001000',
  30  |                 default: true,
  31  |             },
  32  |         ],
  33  |     };
  34  | }
  35  | 
  36  | async function seedSession(page: Page, roles: readonly string[]): Promise<void> {
  37  |     await page.goto('/acesso');
  38  |     await page.evaluate((r) => {
  39  |         localStorage.setItem(
  40  |             'pizzify.session',
  41  |             JSON.stringify({ token: 't', principal: { subject: 'equipe', roles: r } }),
  42  |         );
  43  |     }, roles);
  44  | }
  45  | 
  46  | test.describe('Clientes — edição e desativação (US3)', () => {
  47  |     test('equipe edita o cliente e volta à lista', async ({ page }) => {
  48  |         await page.route(BY_ID_PATH, (route) => {
  49  |             const method = route.request().method();
  50  |             if (method === 'PUT') {
  51  |                 return route.fulfill({
  52  |                     status: 200,
  53  |                     contentType: 'application/json',
  54  |                     body: JSON.stringify(customer('ACTIVE', 'Maria S. Silva')),
  55  |                 });
  56  |             }
  57  |             if (method === 'GET') {
  58  |                 return route.fulfill({
  59  |                     status: 200,
  60  |                     contentType: 'application/json',
  61  |                     body: JSON.stringify(customer('ACTIVE')),
  62  |                 });
  63  |             }
  64  |             return route.continue();
  65  |         });
  66  |         await page.route(LIST_PATH, (route) =>
  67  |             route.request().method() === 'GET'
  68  |                 ? route.fulfill({
  69  |                       status: 200,
  70  |                       contentType: 'application/json',
  71  |                       body: JSON.stringify({
  72  |                           content: [customer('ACTIVE', 'Maria S. Silva')],
  73  |                           page: 0,
  74  |                           size: 20,
  75  |                           totalElements: 1,
  76  |                           totalPages: 1,
  77  |                       }),
  78  |                   })
  79  |                 : route.continue(),
  80  |         );
  81  |         await seedSession(page, ['GERENTE']);
  82  | 
  83  |         await page.goto('/admin/clientes/c1/editar');
  84  |         await expect(page.getByRole('heading', { name: 'Editar cliente' })).toBeVisible();
  85  |         await expect(page.getByLabel('Nome')).toHaveValue('Maria Silva');
  86  | 
  87  |         await page.getByLabel('Nome').fill('Maria S. Silva');
  88  |         await page.getByRole('button', { name: 'Salvar' }).click();
  89  | 
  90  |         await expect(page).toHaveURL(/\/admin\/clientes$/);
  91  |     });
  92  | 
  93  |     test('equipe desativa o cliente (status reflete INATIVO)', async ({ page }) => {
  94  |         let deactivated = false;
  95  |         await page.route(BY_ID_PATH, (route) => {
  96  |             const method = route.request().method();
  97  |             if (method === 'DELETE') {
  98  |                 deactivated = true;
  99  |                 return route.fulfill({ status: 204 });
  100 |             }
  101 |             if (method === 'GET') {
  102 |                 return route.fulfill({
  103 |                     status: 200,
  104 |                     contentType: 'application/json',
  105 |                     body: JSON.stringify(customer(deactivated ? 'INACTIVE' : 'ACTIVE')),
  106 |                 });
  107 |             }
  108 |             return route.continue();
  109 |         });
  110 |         await seedSession(page, ['GERENTE']);
  111 | 
  112 |         await page.goto('/admin/clientes/c1');
> 113 |         await page.getByRole('button', { name: 'Desativar' }).click();
      |                                                               ^ Error: locator.click: Test timeout of 30000ms exceeded.
  114 | 
  115 |         await expect(page.getByText('INATIVO')).toBeVisible();
  116 |         await expect(page.getByRole('button', { name: 'Desativar' })).toBeHidden();
  117 |     });
  118 | 
  119 |     test('desativação de cliente já inativo mostra erro (409)', async ({ page }) => {
  120 |         await page.route(BY_ID_PATH, (route) => {
  121 |             const method = route.request().method();
  122 |             if (method === 'DELETE') {
  123 |                 return route.fulfill({
  124 |                     status: 409,
  125 |                     contentType: 'application/json',
  126 |                     body: JSON.stringify({
  127 |                         errors: [{ code: 'customer.already_inactive', message: 'Cliente já está inativo.' }],
  128 |                     }),
  129 |                 });
  130 |             }
  131 |             if (method === 'GET') {
  132 |                 return route.fulfill({
  133 |                     status: 200,
  134 |                     contentType: 'application/json',
  135 |                     body: JSON.stringify(customer('ACTIVE')),
  136 |                 });
  137 |             }
  138 |             return route.continue();
  139 |         });
  140 |         await seedSession(page, ['GERENTE']);
  141 | 
  142 |         await page.goto('/admin/clientes/c1');
  143 |         await page.getByRole('button', { name: 'Desativar' }).click();
  144 | 
  145 |         await expect(page.getByText('Cliente já está inativo.')).toBeVisible();
  146 |     });
  147 | });
  148 | 
```