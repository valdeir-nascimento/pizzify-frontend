// @ts-check
// ESLint (flat config): angular-eslint + typescript-eslint + Sheriff (fronteiras) + pureza do domínio.
const eslint = require('@eslint/js');
const tseslint = require('typescript-eslint');
const angular = require('angular-eslint');
const sheriff = require('@softarc/eslint-plugin-sheriff');

module.exports = tseslint.config(
  {
    ignores: ['dist/**', '.angular/**', 'coverage/**', 'node_modules/**', 'playwright-report/**'],
  },
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      ...tseslint.configs.recommended,
      ...angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      '@angular-eslint/directive-selector': [
        'error',
        { type: 'attribute', prefix: ['app', 'pz'], style: 'camelCase' },
      ],
      '@angular-eslint/component-selector': [
        'error',
        { type: 'element', prefix: ['app', 'pz'], style: 'kebab-case' },
      ],
    },
  },
  {
    files: ['**/*.html'],
    extends: [...angular.configs.templateRecommended, ...angular.configs.templateAccessibility],
    rules: {},
  },
  // Fronteiras de camada/feature (equivalente ao ArchUnit): lê sheriff.config.ts.
  sheriff.configs.all,
  // Pureza do domínio: TypeScript puro, sem framework nem outras camadas.
  {
    files: ['src/app/features/**/domain/**/*.ts'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: [
                '@angular/*',
                'rxjs',
                'rxjs/*',
                '@core/*',
                '@shared/*',
                '@features/*',
                '@layouts/*',
              ],
              message:
                'O domínio deve ser livre de framework e de outras camadas (TypeScript puro).',
            },
          ],
        },
      ],
    },
  },
  // Specs e harness de teste: APIs mais soltas e fora das fronteiras do Sheriff
  // (as fronteiras governam o código de produção, não os testes).
  {
    files: ['**/*.spec.ts', 'src/testing/**/*.ts', 'e2e/**/*.ts'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'off',
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@softarc/sheriff/dependency-rule': 'off',
      '@softarc/sheriff/encapsulation': 'off',
    },
  },
);
