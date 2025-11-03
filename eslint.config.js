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
  },

  // 7. 型チェックに依存する「特に重要なルール」
  // (saas-eslint.config.js や wpic-stack-eslint.js から抜粋)
  {
    files: ['**/*.{ts,tsx}'],
    rules: {
      // Promiseの処理忘れをエラーにする（型チェック必須）
      '@typescript-eslint/no-floating-promises': 'error',

      // onClick={async () => ...} などを正しく扱う（型チェック必須）
      '@typescript-eslint/no-misused-promises': [
        'error',
        { checksVoidReturn: { attributes: false } },
      ],

      // (オプション) Remixなどで `throw new Response()` を許可する設定
      // '@typescript-eslint/only-throw-error': [
      //   'error',
      //   {
      //     allow: [{ from: 'lib', name: 'Response' }],
      //   },
      // ],
    },
  },

  // 8. Prettier (必須: 必ず最後に配置する)
  // これがESLintのスタイルルールを無効化し、フォーマットをPrettierに一任します
  eslintPluginPrettierRecommended,
);
