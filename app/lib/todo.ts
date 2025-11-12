import { z } from 'zod';

export const TodoSchema = z.object({
  id: z.string().optional(),
  title: z.string().min(1, 'Title is required'),
  completed: z.boolean().optional(),
});

export type Todo = z.infer<typeof TodoSchema>;

// サーバーメモリにTODOを保存します
let todos: Todo[] = [
  { id: '1', title: 'React Routerを学ぶ', completed: true },
  { id: '2', title: 'Conformを試す', completed: false },
  { id: '3', title: 'shadcn/uiを調べる', completed: false },
];

export function getTodos() {
  return todos;
}

export function getTodo(id: string) {
  return todos.find(todo => todo.id === id);
}

export function addTodo(todo: Omit<Todo, 'id' | 'completed'>) {
  const newTodo = {
    id: String(todos.length + 1),
    title: todo.title,
    completed: false,
  };
  todos.push(newTodo);
  return newTodo;
}

export function updateTodo(
  id: string,
  updates: Partial<Omit<Todo, 'id'>>,
) {
  const todo = getTodo(id);
  if (!todo) {
    return null;
  }
  if (updates.title !== undefined) {
    todo.title = updates.title;
  }
  if (updates.completed !== undefined) {
    todo.completed = updates.completed;
  }
  return todo;
}

export function deleteTodo(id: string) {
  todos = todos.filter(todo => todo.id !== id);
}