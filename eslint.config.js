import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { includeIgnoreFile } from '@eslint/compat';
import eslint from '@eslint/js';
import { defineConfig } from 'eslint/config';
import eslintPluginPrettierRecommended from 'eslint-plugin-prettier/recommended';
import tseslint from 'typescript-eslint';

// Reactプラグインのインポート（saas-eslint.config.jsでは省略されていましたが、通常は必要です）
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

  // 3. TypeScriptの基本的な推奨ルール
  // (型チェックが不要な 'recommended' の方が、セットアップ初期は高速で簡単です)
  ...tseslint.configs.recommended,

  // 4. Reactの基本的な推奨ルール
  pluginReact.configs.flat.recommended,

  // 5. React Hooksの基本的な推奨ルール
  {
    plugins: {
      'react-hooks': pluginReactHooks,
    },
    rules: pluginReactHooks.configs.recommended.rules,
  },

  // 6. Prettier (必須: 必ず最後に配置する)
  // これがESLintのスタイルルールを無効化し、フォーマットをPrettierに一任します
  eslintPluginPrettierRecommended,
);
