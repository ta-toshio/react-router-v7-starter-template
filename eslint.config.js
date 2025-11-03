import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { includeIgnoreFile } from '@eslint/compat';
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import tseslint from 'typescript-eslint';

// Reactプラグインのインポート
import pluginReact from 'eslint-plugin-react';
import pluginReactHooks from 'eslint-plugin-react-hooks';

// Importプラグインのインポート
import importPlugin from 'eslint-plugin-import';

// Unicornプラグインのインポート
import eslintPluginUnicorn from 'eslint-plugin-unicorn';

// Check-fileプラグインのインポート
import checkFile from 'eslint-plugin-check-file';

// --- .gitignore を読み込む設定 ---
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const gitignorePath = path.resolve(__dirname, '.gitignore');
// ---------------------------------

export default defineConfig(
  // .gitignoreの無視設定を読み込む
  includeIgnoreFile(gitignorePath),

  // 1. 基本的な無視設定
  {
    ignores: [
      'node_modules/**',
      'dist/**',
      'build/**',
      '.cursor/**',
      'scripts/**',
      'eslint.config.js', // 設定ファイル自体を除外
      'prettier.config.js',
      'vite.config.ts',
      'react-router.config.ts',
    ],
  },

  // 2. ESLintの基本的な推奨ルール
  eslint.configs.recommended,

  // 3. TypeScriptの「型チェック込み」の推奨ルール
  // (saas-eslint.config.js と同じ設定)
  tseslint.configs.recommendedTypeChecked,

  // 4. Unicornの推奨ルール
  eslintPluginUnicorn.configs['flat/recommended'],

  // 5. Reactの基本的な推奨ルール
  pluginReact.configs.flat.recommended,

  // 6. React Hooksの基本的な推奨ルール
  {
    plugins: {
      'react-hooks': pluginReactHooks,
    },
    rules: pluginReactHooks.configs.recommended.rules,
  },

  // 7. 型チェックを有効にするための設定
  {
    languageOptions: {
      parserOptions: {
        projectService: true, // 👈 これが型チェックを有効にします
        tsconfigRootDir: import.meta.dirname,
      },
    },
    settings: {
      react: {
        version: 'detect', // Reactバージョンを自動検出
      },
    },
  },

  // 8. 型チェックに依存する「特に重要なルール」
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      import: importPlugin,
    },
    rules: {
      // === Promise/非同期処理 ===
      // Promiseの処理忘れをエラーにする（型チェック必須）
      '@typescript-eslint/no-floating-promises': 'error',

      // onClick={async () => ...} などを正しく扱う（型チェック必須）
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],

      // === TypeScript型安全性強化 ===
      // type と interface を統一（typeを推奨）
      '@typescript-eslint/consistent-type-definitions': ['error', 'type'],

      // import type を強制（バンドルサイズ削減）
      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'separate-type-imports',
          disallowTypeAnnotations: true,
        },
      ],

      // 未使用変数の検出を強化
      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          args: 'all',
          argsIgnorePattern: '^_',
          caughtErrors: 'all',
          caughtErrorsIgnorePattern: '^_',
          destructuredArrayIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          ignoreRestSiblings: true,
        },
      ],

      // === React 17+ 対応 ===
      // React 17+では import React from 'react' が不要
      'react/react-in-jsx-scope': 'off',

      // TypeScript使用時は prop-types 不要
      'react/prop-types': 'off',

      // === エラー処理 ===
      // throw文でErrorオブジェクト以外も許可（React Router/Remix対応）
      '@typescript-eslint/only-throw-error': [
        'error',
        {
          allow: [
            // カスタム型の許可
            {
              from: 'file',
              name: 'DataWithResponseInit',
            },
            {
              from: 'file',
              name: 'ErrorResponse',
            },
            // 標準Responseオブジェクトの許可
            {
              from: 'lib',
              name: 'Response',
            },
          ],
        },
      ],

      // === Import整理 ===
      // Import文の順序を自動整理
      'import/order': [
        'error',
        {
          groups: [
            'builtin',   // Node.js組み込みモジュール
            'external',  // npmパッケージ
            'internal',  // 内部パッケージ
            'parent',    // 親ディレクトリ
            'sibling',   // 同一ディレクトリ
            'index',     // indexファイル
            'object',    // オブジェクトインポート
          ],
          'newlines-between': 'always', // グループ間に空行を入れる
          alphabetize: { order: 'asc', caseInsensitive: true }, // アルファベット順
        },
      ],

      // === Unicornルールのカスタマイズ ===
      'unicorn/better-regex': 'warn',
      'unicorn/no-process-exit': 'off',
      'unicorn/no-array-reduce': 'off',
      'unicorn/no-array-callback-reference': 'off',
      'unicorn/prevent-abbreviations': [
        'error',
        {
          replacements: {
            args: false,
            params: false,
            props: false,
            utils: false,
          },
        },
      ],
      'unicorn/filename-case': 'off', // ファイル名のケース強制を無効化
    },
  },

  // 9. Check-file: ファイル名とフォルダ名の命名規則
  {
    files: ['**/*.{ts,tsx}'],
    plugins: {
      'check-file': checkFile,
    },
    rules: {
      'check-file/filename-naming-convention': [
        'error',
        {
          '**/*.{ts,tsx}': 'KEBAB_CASE',
        },
        {
          ignoreMiddleExtensions: true,
        },
      ],
    },
  },
  {
    plugins: {
      'check-file': checkFile,
    },
    files: ['app/**/!(__tests__)/*'],
    rules: {
      'check-file/folder-naming-convention': [
        'error',
        {
          '**/*': 'KEBAB_CASE',
        },
      ],
    },
  },

  // 10. Prettier (必須: 必ず最後に配置する)
  // これがESLintのスタイルルールを無効化し、フォーマットをPrettierに一任します
  eslintPluginPrettierRecommended,
);
