# ESLint セットアップガイド

**最終更新**: 2025-11-03
**プロジェクト**: React Router + TypeScript

---

## 📋 概要

このプロジェクトでは、TypeScript + React + React Routerのコード品質を保証するため、包括的なESLint設定を導入しています。

### 導入済みプラグイン

| プラグイン | バージョン | 用途 |
|-----------|----------|------|
| `eslint` | ^9.39.0 | ESLint本体 |
| `typescript-eslint` | ^8.46.2 | TypeScript対応 |
| `eslint-plugin-react` | ^7.37.5 | React ルール |
| `eslint-plugin-react-hooks` | ^7.0.1 | React Hooks ルール |
| `eslint-plugin-import` | ^2.32.0 | Import整理 |
| `eslint-plugin-unicorn` | ^62.0.0 | コード品質向上 |
| `eslint-plugin-check-file` | ^3.3.0 | ファイル/フォルダ命名規則 |
| `eslint-plugin-prettier` | ^5.5.4 | Prettier統合 |
| `prettier` | ^3.6.2 | コードフォーマッター |

---

## 🎯 主要な設定内容

### 1. TypeScript型安全性

```javascript
// Promise処理忘れをエラー化
'@typescript-eslint/no-floating-promises': 'error'

// type定義を統一（interfaceではなくtype）
'@typescript-eslint/consistent-type-definitions': ['error', 'type']

// import type を強制（バンドルサイズ削減）
'@typescript-eslint/consistent-type-imports': ['error', { ... }]

// 未使用変数の厳格検出（_プレフィックスは許可）
'@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }]
```

### 2. React 17+ 対応

```javascript
// import React from 'react' 不要
'react/react-in-jsx-scope': 'off'

// TypeScript使用時はprop-types不要
'react/prop-types': 'off'
```

### 3. React Router/Remix対応

```javascript
// throw new Response() を許可
'@typescript-eslint/only-throw-error': [
  'error',
  {
    allow: [
      { from: 'file', name: 'DataWithResponseInit' },
      { from: 'file', name: 'ErrorResponse' },
      { from: 'lib', name: 'Response' },
    ],
  },
]
```

### 4. Import自動整理

```javascript
'import/order': [
  'error',
  {
    groups: [
      'builtin',   // Node.js組み込み
      'external',  // npmパッケージ
      'internal',  // 内部パッケージ
      'parent',    // 親ディレクトリ
      'sibling',   // 同一ディレクトリ
      'index',     // indexファイル
      'object',    // オブジェクトインポート
    ],
    'newlines-between': 'always',
    alphabetize: { order: 'asc' },
  },
]
```

### 5. ファイル/フォルダ命名規則

**ファイル名**: `kebab-case` 強制
```javascript
'check-file/filename-naming-convention': [
  'error',
  { '**/*.{ts,tsx}': 'KEBAB_CASE' },
  { ignoreMiddleExtensions: true }, // user-profile.test.tsx → OK
]
```

**フォルダ名**: `kebab-case` 強制
```javascript
'check-file/folder-naming-convention': [
  'error',
  { '**/*': 'KEBAB_CASE' },
]
```

### 6. Unicorn コード品質ルール

```javascript
// 以下のルールを無効化（プロジェクト特性に合わせて調整）
'unicorn/no-process-exit': 'off',
'unicorn/no-array-reduce': 'off',
'unicorn/no-array-callback-reference': 'off',

// 省略語の許可設定
'unicorn/prevent-abbreviations': [
  'error',
  {
    replacements: {
      args: false,   // args 許可
      params: false, // params 許可
      props: false,  // props 許可（React必須）
      utils: false,  // utils 許可
    },
  },
]

// ファイル名ケースチェックは無効化（check-fileを使用）
'unicorn/filename-case': 'off',
```

---

## 🚀 使い方

### Lintチェック

```bash
# すべてのファイルをチェック
pnpm lint

# 自動修正
pnpm lint:fix
```

### フォーマット

```bash
# すべてのファイルをフォーマット
pnpm format

# フォーマットチェック（CIで使用）
pnpm format:check
```

---

## 📁 ファイル/フォルダ命名規則

### ✅ OK（推奨）

```
app/
├── routes/
│   ├── home.tsx              ✅ kebab-case
│   ├── add-todo.tsx          ✅ kebab-case
│   └── user-profile.test.tsx ✅ 中間拡張子は無視
├── components/
│   └── button-group/         ✅ kebab-case folder
│       └── index.tsx         ✅
└── utils/
    └── format-date.ts        ✅
```

### ❌ NG（エラー）

```
app/
├── routes/
│   ├── addTodo.tsx           ❌ camelCase
│   └── UserProfile.tsx       ❌ PascalCase
└── userProfile/              ❌ camelCase folder
    └── index.tsx
```

---

## 🔧 設定ファイル構成

### eslint.config.js の構成

```javascript
export default defineConfig(
  includeIgnoreFile(gitignorePath),        // 1. .gitignore読み込み
  { ignores: [...] },                       // 2. 無視設定
  eslint.configs.recommended,               // 3. JS基本ルール
  tseslint.configs.recommendedTypeChecked,  // 4. TS型チェック込みルール
  eslintPluginUnicorn.configs['flat/recommended'], // 5. Unicorn推奨ルール
  pluginReact.configs.flat.recommended,     // 6. React推奨ルール
  { plugins: { 'react-hooks': ... } },      // 7. React Hooksルール
  { languageOptions: { ... } },             // 8. 型チェック有効化
  { files: ['**/*.{ts,tsx}'], rules: {...} }, // 9. TypeScript固有ルール
  { files: ['**/*.{ts,tsx}'], ... },        // 10. Check-fileファイル名ルール
  { files: ['app/**/!(__tests__)/*'], ... }, // 11. Check-fileフォルダ名ルール
  eslintPluginPrettierRecommended,          // 12. Prettier（必ず最後）
);
```

---

## 💡 特記事項

### Prettier との統合

- **eslint-plugin-prettier**: PrettierをESLintルールとして実行
- **eslint-config-prettier**: ESLintのスタイルルールを無効化
- `pnpm lint:fix` でLint + Format を一度に実行可能

### React バージョン自動検出

```javascript
settings: {
  react: {
    version: 'detect', // package.jsonから自動検出
  },
}
```

### シングルクォーテーション強制

```javascript
// prettier.config.js
singleQuote: true  // 'string' を強制、"string" は不可
```

---

## 🎓 よくある質問

### Q: ファイル名がPascalCaseでエラーになる

A: このプロジェクトでは`kebab-case`を強制しています。

```bash
# 修正例
UserProfile.tsx → user-profile.tsx
AddTodo.tsx     → add-todo.tsx
```

### Q: import順序がバラバラになる

A: `pnpm lint:fix` で自動整理されます。

### Q: ダブルクォーテーションでエラーになる

A: このプロジェクトではシングルクォーテーション（`'`）を強制しています。
`pnpm lint:fix` で自動修正されます。

### Q: `_args`のような未使用変数でエラーが出ない？

A: `_`プレフィックスは「意図的に未使用」を示すため、エラーになりません。

```typescript
export function meta(_args: Route.MetaArgs) {
  // _args は使用しないが、型定義のため必要
}
```

---

## 📚 参考リソース

- [ESLint公式ドキュメント](https://eslint.org/)
- [typescript-eslint](https://typescript-eslint.io/)
- [eslint-plugin-react](https://github.com/jsx-eslint/eslint-plugin-react)
- [eslint-plugin-unicorn](https://github.com/sindresorhus/eslint-plugin-unicorn)
- [eslint-plugin-check-file](https://github.com/DukeLuo/eslint-plugin-check-file)
- [Prettier](https://prettier.io/)

---

## 📝 変更履歴

### 2025-11-03
- ✅ 初期セットアップ完了
- ✅ TypeScript型チェック有効化
- ✅ React/React Hooksプラグイン追加
- ✅ Unicornプラグイン追加
- ✅ check-fileプラグイン追加（命名規則強制）
- ✅ Prettier統合完了
