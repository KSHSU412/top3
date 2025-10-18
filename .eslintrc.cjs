module.exports = {
  root: true,
  parser: '@typescript-eslint/parser',
  parserOptions: {
    project: true
  },
  plugins: ['@typescript-eslint'],
  extends: ['next/core-web-vitals', 'plugin:@typescript-eslint/recommended', 'prettier'],
  ignorePatterns: ['public/sw.js'],
  rules: {
    '@typescript-eslint/explicit-module-boundary-types': 'off'
  }
};
