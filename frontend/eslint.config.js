import js from '@eslint/js';
import globals from 'globals';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import tseslint from 'typescript-eslint';

const FEATURES = ['usuarios', 'catalogo', 'ofertas', 'reportes', 'sanciones'];

const SIN_RUTAS_LARGAS = { group: ['../../*'], message: 'Usa el alias @/ en lugar de ../../' };
const SIN_SERVICES = {
  group: ['**/services/*', '@/common/api/*'],
  message: 'Las pantallas y componentes no llaman services. Usa un hook de la carpeta hooks/.',
};
const SIN_UI = {
  group: ['**/pages/*', '**/components/*', '@/routes/*'],
  message: 'Esta capa no puede depender de pantallas ni componentes.',
};
const SIN_REACT = { group: ['react', 'react-dom', 'react-router-dom', '**/hooks/*', '**/context/*'], message: 'Un service no usa React, solo habla con la API.' };
const SIN_FEATURES = {
  group: [...FEATURES.map((f) => `@/${f}/*`), '@/routes/*', '@/components/*', '@/App'],
  message: 'common no puede depender de una feature.',
};

const restringir = (...patterns) => ({ 'no-restricted-imports': ['error', { patterns }] });

export default tseslint.config(
  { ignores: ['dist', 'node_modules'] },
  {
    files: ['**/*.{ts,tsx}'],
    extends: [js.configs.recommended, ...tseslint.configs.recommended],
    languageOptions: {
      ecmaVersion: 2022,
      sourceType: 'module',
      globals: { ...globals.browser },
    },
    plugins: { 'react-hooks': reactHooks, 'react-refresh': reactRefresh },
    rules: {
      ...reactHooks.configs.recommended.rules,
      '@typescript-eslint/no-unused-vars': ['error', { varsIgnorePattern: '^[A-Z_]', argsIgnorePattern: '^_' }],
      'no-console': 'error',
      'react-refresh/only-export-components': ['warn', { allowConstantExport: true }],
    },
  },
  { files: ['src/**/*.{ts,tsx}'], rules: restringir(SIN_RUTAS_LARGAS) },
  { files: ['src/**/pages/**/*.tsx', 'src/**/components/**/*.tsx'], rules: restringir(SIN_RUTAS_LARGAS, SIN_SERVICES) },
  { files: ['src/**/hooks/**/*.ts'], rules: restringir(SIN_RUTAS_LARGAS, SIN_UI) },
  { files: ['src/**/services/**/*.ts'], ignores: ['**/*.test.ts'], rules: restringir(SIN_RUTAS_LARGAS, SIN_UI, SIN_REACT) },
  { files: ['src/common/**/*.{ts,tsx}'], rules: restringir(SIN_RUTAS_LARGAS, SIN_FEATURES) },
  {
    files: ['src/**/context/*.tsx', 'src/common/components/Campo.tsx'],
    rules: { 'react-refresh/only-export-components': 'off' },
  },
  {
    files: ['vite.config.ts', 'eslint.config.js'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['**/*.test.{ts,tsx}'],
    languageOptions: { globals: { ...globals.node } },
  },
  {
    files: ['public/**/*.js'],
    extends: [js.configs.recommended],
    languageOptions: { sourceType: 'script', globals: { ...globals.browser } },
  },
);
