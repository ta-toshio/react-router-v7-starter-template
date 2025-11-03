# CLAUDE_ja.md

このファイルは、このリポジトリで作業する際にClaude Code (claude.ai/code) へのガイダンスを提供します。

---

## プロジェクト概要

これは、TypeScript、サーバーサイドレンダリング (SSR)、およびTailwind CSS v4を使用した **React Router v7** アプリケーションです。プロジェクトはパッケージマネージャーとして **pnpm** を使用しています。

**主要なスタック:**
- React Router v7（SSR有効、`react-router.config.ts`で設定可能）
- React 19 + TypeScript
- Tailwind CSS v4（カスタムテーマ付き）
- Vite（バンドラー）
- 包括的なESLint + Prettier設定

---

## 開発コマンド

### コア開発
```bash
pnpm dev              # 開発サーバーを起動 (http://localhost:5173)
pnpm build            # 本番ビルド（build/に出力）
pnpm start            # 本番サーバーを実行
pnpm typecheck        # 型を生成してTypeScriptチェックを実行
```

### コード品質
```bash
pnpm lint             # ESLintエラーをチェック
pnpm lint:fix         # ESLintエラーを自動修正
pnpm format           # すべてのファイルをPrettierでフォーマット
pnpm format:check     # フォーマットをチェック（CI用）
```

**注意:** このプロジェクトは **pnpm** を使用しており、npmやyarnではありません。

---

## アーキテクチャ

### ルート設定 (`app/routes.ts`)

React Router v7は、ファイルベースのルーティングではなく**プログラマティックなルート設定**を使用します:

```typescript
export default [
  layout('routes/layout.tsx', [
    index('routes/home.tsx'),
    route('add-todo', 'routes/add-todo.tsx'),
    route('edit-todo', 'routes/edit-todo.tsx'),
  ]),
] satisfies RouteConfig;
```

ルートは`app/routes.ts`でヘルパー関数を使用して明示的に定義されます:
- `layout()` - 子ルートをレイアウトコンポーネントでラップ
- `index()` - パスのデフォルトルート
- `route()` - パスとコンポーネントを指定してルートを定義

### 型生成

React Router v7はルート用の型を自動生成します:
- `pnpm typecheck`を実行して型を生成
- 型は`./+types/[ルート名]`から`Route`としてインポート可能
- 各ルートファイルは型付きpropsを取得: `Route.LoaderArgs`, `Route.MetaArgs`など

```typescript
// 例: app/routes/home.tsx
import type { Route } from './+types/home';

export function meta(_args: Route.MetaArgs) { ... }
export default function Home() { ... }
```

### アプリケーション構造

```
app/
├── root.tsx              # <html>を含むルートレイアウト、エラーバウンダリ
├── routes.ts             # ルート設定（プログラマティック）
├── routes/               # ルートコンポーネント
│   ├── layout.tsx        # すべてのルートの共有レイアウト
│   ├── home.tsx          # インデックスルート
│   ├── add-todo.tsx
│   └── edit-todo.tsx
├── components/
│   └── ui/               # 再利用可能なUIコンポーネント
└── app.css               # グローバルスタイル + Tailwind設定
```

**重要なポイント:**
- `root.tsx`は`<html>`, `<head>`, `<body>`を含むルート`<Layout>`を提供
- `routes/layout.tsx`はアプリケーションルート用の共有UIを提供
- 型インポートは`./+types/[名前]`パターンを使用（自動生成）
- SSRはデフォルトで有効（`react-router.config.ts`）

---

## コード品質基準

### 命名規則

**ファイルとフォルダ:** `kebab-case`（`eslint-plugin-check-file`で強制）

```bash
# ✅ 正しい
add-todo.tsx
user-profile/

# ❌ 間違い
AddTodo.tsx
userProfile/
```

**例外:** テストファイルは`.test.tsx`や`.spec.tsx`を使用可能（中間拡張子は無視）。

### TypeScript

- **`interface`ではなく`type`を使用**（ESLintで強制）
- **型のみのインポートには`import type`を使用**（強制）
- **未使用変数:** 意図的であることを示すために`_`をプレフィックス（例: `_args`）
- **浮遊Promise禁止:** すべてのPromiseは処理する必要あり

### React

- **`import React from 'react'`は不要**（React 17+ JSX変換）
- **PropTypesは不要**（代わりにTypeScriptを使用）
- **React Router固有:** ローダー/アクションで`throw new Response()`が可能（ESLintで許可）

### Import整理

インポートは`eslint-plugin-import`によって自動ソート:
1. Node.js組み込みモジュール
2. 外部パッケージ
3. 内部パッケージ
4. 親ディレクトリからのインポート
5. 兄弟ディレクトリからのインポート
6. インデックスファイル
7. オブジェクトインポート

グループは空行で区切られ、アルファベット順にソートされます。

### フォーマット

- **シングルクォート**を文字列に使用（JSX属性はダブルクォート）
- **セミコロン**必須
- **末尾カンマ**必須
- **80文字**の行幅
- **2スペース**のインデント（タブではなくスペース）

`pnpm lint:fix`を実行すると、ほとんどの問題が自動修正されます。

---

## Tailwind CSS v4

このプロジェクトは`app/app.css`でカスタムテーマを使用した **Tailwind CSS v4** を使用しています:

```css
@import 'tailwindcss';

@theme {
  --font-sans: 'Inter', ui-sans-serif, system-ui, sans-serif, ...;
}
```

**Tailwind機能:**
- `prettier-plugin-tailwindcss`がクラス名を自動ソート
- ユーティリティ関数をサポート: `clsx`, `cn`, `cva`
- `dark:`プレフィックスによるダークモード（システム設定検出）

---

## 重要なファイル

- **`eslint.config.js`** - ESLint v9フラット設定（12セクション構成）
- **`prettier.config.js`** - TypeScript型ヒント付きPrettier設定
- **`react-router.config.ts`** - React Router設定（SSRのオン/オフ）
- **`app/routes.ts`** - プログラマティックなルート定義
- **`docs/eslint-setup-guide.md`** - 包括的なESLintドキュメント

---

## 本番ビルド出力

```
build/
├── client/    # 静的アセット（HTML、CSS、JS）
└── server/    # SSR用のサーバーサイドコード
```

両方のディレクトリをデプロイしてください。組み込みサーバー（`pnpm start`）は本番対応です。

---

## 一般的なパターン

### ローダー付きルート
```typescript
import type { Route } from './+types/example';

export async function loader({ params }: Route.LoaderArgs) {
  return { data: await fetchData(params.id) };
}

export default function Example({ loaderData }: Route.ComponentProps) {
  return <div>{loaderData.data}</div>;
}
```

### メタ付きルート
```typescript
export function meta({ data }: Route.MetaArgs) {
  return [
    { title: data.title },
    { name: 'description', content: data.description },
  ];
}
```

### エラーハンドリング
- `app/root.tsx`のルートレベルエラーバウンダリ
- `export function ErrorBoundary()`によるルートごとのエラーバウンダリ
- `isRouteErrorResponse()`を使用してルートエラーと例外を区別
