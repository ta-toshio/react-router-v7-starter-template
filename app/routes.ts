import {
  type RouteConfig,
  index,
  route,
  layout,
} from '@react-router/dev/routes';

export default [
  layout('routes/layout.tsx', [
    index('routes/index.tsx'),
    route('add-todo', 'routes/add-todo.tsx'),
    route('edit-todo', 'routes/edit-todo.tsx'),
  ]),
] satisfies RouteConfig;
