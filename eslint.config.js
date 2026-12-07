/**
 * ESLint 9 — flat config. Reglas `recommended` (JS + TypeScript) como error en todo el código.
 * El legacy ya no existe (historia 3-5): no hay excepciones.
 */
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  {
    ignores: [
      'dist/',
      'coverage/',
      'node_modules/',
      'Papers/',
      'docs/',
      'public/',
      'playwright-report/',
      'test-results/',
      '.tmp/',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  // Reglas de arquitectura (antes en prosa en docs/project-context.md, ahora chequeadas acá).
  {
    files: ['src/**/*.ts'],
    rules: {
      'no-restricted-syntax': [
        'error',
        ...['ImportDeclaration', 'ExportNamedDeclaration', 'ExportAllDeclaration'].map((node) => ({
          selector: `${node}[source.value=/^\\.{1,2}\\/(?!.*\\.(js|json|css|svg|png|woff2?)$)/]`,
          message: 'Los imports relativos llevan extensión .js.',
        })),
      ],
    },
  },
  {
    files: ['src/engine/**/*.ts'],
    ignores: ['src/engine/**/__tests__/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-globals': [
        'error',
        ...['window', 'document', 'navigator', 'localStorage', 'sessionStorage', 'fetch'].map((name) => ({
          name,
          message: 'El motor es puro: sin DOM ni red.',
        })),
        ...['setTimeout', 'setInterval', 'clearTimeout', 'clearInterval', 'requestAnimationFrame'].map((name) => ({
          name,
          message: 'El motor es puro: sin timers.',
        })),
      ],
      'no-restricted-properties': [
        'error',
        { object: 'Math', property: 'random', message: 'El motor usa el Rng inyectado, no Math.random.' },
        { object: 'Date', property: 'now', message: 'El motor no depende del reloj.' },
      ],
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/ai/**', '**/app/**', '**/ui/**', '**/sim/**'],
              message: 'Capas: engine → ai → app → ui. El motor no importa capas de arriba.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/ai/**/*.ts'],
    ignores: ['src/ai/**/__tests__/**'],
    rules: {
      '@typescript-eslint/no-explicit-any': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['**/app/**', '**/ui/**'],
              message: 'Capas: engine → ai → app → ui. La IA no importa app ni ui.',
            },
          ],
        },
      ],
    },
  },
  {
    files: ['**/*.{ts,js,mjs,cjs}'],
    languageOptions: {
      globals: { ...globals.browser, ...globals.node },
    },
    rules: {
      // Convención del proyecto: `_` como prefijo de stubs / parámetros y
      // variables no usados (historia 1-1, auditoría ciclo 1).
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],
    },
  }
);
