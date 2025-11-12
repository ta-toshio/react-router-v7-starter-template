import {
  type RouteConfig,
  index,
  route,
  layout,
  prefix,
} from '@react-router/dev/routes';

export default [
  layout('routes/layout.tsx', [
    index('routes/home.tsx'),

    ...prefix('examples/todos', [
      index('routes/examples/todo/index.tsx'),
      route('add-todo', 'routes/examples/todo/add-todo.tsx'),
      route('edit-todo/:id', 'routes/examples/todo/edit-todo.tsx'),
    ]),
  ]),
] satisfies RouteConfig;
