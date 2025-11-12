## プロジェクト概要

これは、TypeScript、サーバーサイドレンダリング (SSR)、およびTailwind CSS v4を使用した **React Router v7** アプリケーションです。プロジェクトはパッケージマネージャーとして **pnpm** を使用しています。

* TypeScriptを使用してください。
* React Routerを使用してください。ルーティング（routes）の定義は `app/routes.ts` に保持してください。
* ソースコードは常に `app` フォルダに配置してください。
* ページは `app/routes/` に配置してください。
* コンポーネントは `app/components/` に配置してください。
* メインページ（デフォルトページ）は `src/routes/home.tsx` です。
* 新しいコンポーネントを含めるようにメインページを更新してください。そうしないと、ユーザーにはコンポーネントが表示されません！
* パッケージをインストールする必要がある場合はバージョンを指定せずにインストールしてください。最新の安定版を使用しましょう。
* すでにインストールしたパッケージのバージョンを絶対にダウングレードしないでください。
* 常に `shadcn/ui` ライブラリの使用を試みてください。
* Tailwind CSS: コンポーネントのスタイリングには常にTailwind CSSを使用してください。レイアウト、スペーシング、色、その他のデザイン面でTailwindのクラスを幅広く活用してください。

利用可能なパッケージとライブラリ:

* アイコン用に `lucide-react` パッケージがインストールされています。
* すべての `shadcn/ui` コンポーネントとその依存関係はインストールされていません。定義必要なコンポーネントはインストールしてください。
  - pnpm dlx shadcn@latest add accordion
  - pnpm dlx shadcn@latest add alert-dialog
  - pnpm dlx shadcn@latest add aspect-ratio
* `shadcn/ui` ライブラリからビルド済みコンポーネントをインポートして使用してください。これらのファイルは編集すべきではないため、変更が必要な場合は新しいコンポーネントを作成してください。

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


#### Sample Routing

```typescript
import {
  type RouteConfig,
  route,
  index,
  layout,
  prefix,
} from "@react-router/dev/routes";

export default [
  index("./home.tsx"),
  route("about", "./about.tsx"),

  layout("./auth/layout.tsx", [
    route("login", "./auth/login.tsx"),
    route("register", "./auth/register.tsx"),
  ]),

  ...prefix("concerts", [
    index("./concerts/home.tsx"),
    route(":city", "./concerts/city.tsx"),
    route("trending", "./concerts/trending.tsx"),
  ]),
] satisfies RouteConfig;
```

### 型生成

React Router v7はルート用の型を自動生成します:
- `pnpm typecheck`を実行して型を生成
- 型は`./+types/[ルート名]`から`Route`としてインポート可能
- 各ルートファイルは型付きpropsを取得: `Route.LoaderArgs`, `Route.MetaArgs`など

```typescript
// 例: app/routes/index.tsx
import type { Route } from './+types/home';

export function meta(_args: Route.MetaArgs) { ... }
export default function IndexPage() { ... }
```

### アプリケーション構造

```
app/
├── root.tsx              # <html>を含むルートレイアウト、エラーバウンダリ
├── routes.ts             # ルート設定（プログラマティック）
├── routes/               # ルートコンポーネント
│   ├── layout.tsx        # すべてのルートの共有レイアウト
│   └── home.tsx          # インデックスルート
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

### フォーマット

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

### エラーハンドリング
- `app/root.tsx`のルートレベルエラーバウンダリ
- `export function ErrorBoundary()`によるルートごとのエラーバウンダリ
- `isRouteErrorResponse()`を使用してルートエラーと例外を区別
