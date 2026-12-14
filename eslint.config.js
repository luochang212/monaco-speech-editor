import js from '@eslint/js';
import tseslint from 'typescript-eslint';

export default [
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      'no-var': 'off',
      'prefer-const': 'off',
      '@typescript-eslint/no-unused-vars': 'warn',
      'no-useless-escape': 'off',
      'no-empty': 'warn',
      'no-cond-assign': 'warn'
    }
  }
];
