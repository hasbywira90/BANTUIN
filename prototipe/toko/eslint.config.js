import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import akar from '../../eslint.config.js';

export default [
  ...akar,
  { files: ['src/**/*.{ts,tsx}'], ...reactHooks.configs.flat.recommended },
  { languageOptions: { globals: { ...globals.browser, ...globals.node } } },
];
