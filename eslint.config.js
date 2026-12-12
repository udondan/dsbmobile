// ESLint only runs the eslint-plugin-unicorn rules that oxlint does not implement.
// Everything else (core, typescript-eslint incl. type-aware rules, the unicorn rules
// oxlint knows) runs in oxlint, see .oxlintrc.json.
import tsParser from '@typescript-eslint/parser';
import oxlint from 'eslint-plugin-oxlint';
import unicorn from 'eslint-plugin-unicorn';

export default [
  { ignores: ['dist/**', 'node_modules/**'] },

  unicorn.configs.recommended,

  {
    files: ['**/*.ts'],
    languageOptions: { parser: tsParser },
    rules: {
      // Keep the usual JSDoc style: leading asterisks and single-line `/** ... */` comments.
      'unicorn/no-asterisk-prefix-in-documentation-comments': 'off',
      'unicorn/single-line-block-comment-style': 'off',
      // Iterator#toArray() and Map.groupBy() are not part of the ES2022 lib we compile against.
      'unicorn/prefer-iterator-to-array': 'off',
      'unicorn/prefer-group-by': 'off',
    },
  },

  // Must come last: switches off every rule oxlint already runs, so nothing is reported twice.
  ...oxlint.buildFromOxlintConfigFile('./.oxlintrc.json'),
];
