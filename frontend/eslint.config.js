//  @ts-check

import { tanstackConfig } from '@tanstack/eslint-config'
import pluginQuery from '@tanstack/eslint-plugin-query'
import pluginRouter from '@tanstack/eslint-plugin-router'

const baseUiMessage =
  'Only src/components/ui/** may import @base-ui/react. Wrap it in a component there and import that.'
const relativeMessage =
  'Import with the #/ alias (for example #/features/users/user-form), not deep relative paths.'
const genMessage =
  'Do not import generated internals. Use `#/api/gen` (SDK/types), `#/api/gen/zod.gen` or `#/api/gen/@tanstack/react-query.gen`. The client is configured only in src/api/client.ts.'

export default [
  {
    ignores: [
      'src/api/gen/**',
      'src/routeTree.gen.ts',
      'dist/**',
      'playwright-report/**',
      'test-results/**',
      'eslint.config.js',
      'prettier.config.js',
    ],
  },
  ...tanstackConfig,
  ...pluginQuery.configs['flat/recommended'],
  ...pluginRouter.configs['flat/recommended'],
  {
    rules: {
      'import/no-cycle': 'off',
      'import/order': 'off',
      'sort-imports': 'off',
      '@typescript-eslint/array-type': 'off',
      '@typescript-eslint/require-await': 'off',
      'pnpm/json-enforce-catalog': 'off',

      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-non-null-assertion': 'error',
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@base-ui/react', '@base-ui/react/*'],
              message: baseUiMessage,
            },
            {
              group: ['../*'],
              message: relativeMessage,
            },
            {
              group: [
                '**/api/gen/client.gen',
                '**/api/gen/sdk.gen',
                '**/api/gen/types.gen',
                '**/api/gen/core/**',
                '**/api/gen/client/**',
              ],
              message: genMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/components/ui/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['../*'],
              message: relativeMessage,
            },
            {
              group: [
                '**/api/gen/client.gen',
                '**/api/gen/sdk.gen',
                '**/api/gen/types.gen',
                '**/api/gen/core/**',
                '**/api/gen/client/**',
              ],
              message: genMessage,
            },
          ],
        },
      ],
    },
  },
  {
    files: ['src/api/client.ts'],
    rules: { 'no-restricted-imports': 'off' },
  },
]
