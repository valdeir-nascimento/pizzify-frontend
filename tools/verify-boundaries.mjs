// Prova automatizada de fronteira: o ESLint DEVE falhar quando o domínio importa framework.
// Cria uma sonda em domain/, roda o lint, exige falha e remove a sonda.
import { execSync } from 'node:child_process';
import { writeFileSync, rmSync } from 'node:fs';

const probe = 'src/app/features/_example/domain/__boundary_probe__.ts';

writeFileSync(
  probe,
  "import { Component } from '@angular/core';\nexport const probe: unknown = Component;\n",
);

let failedAsExpected = false;
try {
  execSync(`npx eslint ${probe}`, { stdio: 'pipe' });
} catch {
  failedAsExpected = true;
} finally {
  rmSync(probe, { force: true });
}

if (!failedAsExpected) {
  console.error('FALHA: o lint deveria ter barrado o import proibido no domínio, mas passou.');
  process.exit(1);
}

console.log('OK: a fronteira do domínio barra imports de framework (lint falhou como esperado).');
