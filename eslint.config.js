import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import prettier from 'eslint-config-prettier'
import { defineConfig, globalIgnores } from 'eslint/config'

export default defineConfig([
  globalIgnores([
    'dist',
    'dist-ssr',
    'design',
    'test-results',
    'playwright-report',
    '.lighthouseci',
    'infra/**/.aws-sam',
    'infra/**/dist',
  ]),
  {
    files: ['**/*.{js,mjs}'],
    extends: [js.configs.recommended],
    languageOptions: { globals: { ...globals.node, ...globals.browser } },
  },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [tseslint.configs.recommended, reactHooks.configs.flat.recommended, reactRefresh.configs.vite],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ['infra/**/*.ts'],
    languageOptions: { globals: globals.node },
  },
  {
    files: ['tests/**', '*.config.ts', 'src/entry-server.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  prettier,
])
