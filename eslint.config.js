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

  // 4. Reactの基本的な推奨ルール
  pluginReact.configs.flat.recommended,

  // 5. React Hooksの基本的な推奨ルール
  {
    plugins: {
      'react-hooks': pluginReactHooks,
    },
    rules: pluginReactHooks.configs.recommended.rules,
  },

  // 6. 型チェックを有効にするための設定
  // (saas-eslint.config.js から抜粋)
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

  // 7. 型チェックに依存する「特に重要なルール」
  // (saas-eslint.config.js や wpic-stack-eslint.js から抜粋)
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
    },
  },

  // 8. Prettier (必須: 必ず最後に配置する)
  // これがESLintのスタイルルールを無効化し、フォーマットをPrettierに一任します
  eslintPluginPrettierRecommended,
);
