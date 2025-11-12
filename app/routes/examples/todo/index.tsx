import { PlusCircle, Trash2, Pencil } from 'lucide-react';
import { useFetcher, useLoaderData, NavLink } from 'react-router';
import type { ActionFunctionArgs } from 'react-router';

import { Button } from '~/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Checkbox } from '~/components/ui/checkbox';
import { Label } from '~/components/ui/label';
import { getTodos, deleteTodo, updateTodo } from '~/lib/todo';

export async function loader() {
  return getTodos();
}

export async function action({ request }: ActionFunctionArgs) {
  const formData = await request.formData();
  const intent = formData.get('intent');
  const id = formData.get('id') as string;

  if (intent === 'delete') {
    deleteTodo(id);
    return { ok: true };
  }

  if (intent === 'toggle') {
    const completed = formData.get('completed') === 'true';
    updateTodo(id, { completed: !completed });
    return { ok: true };
  }

  return { ok: false };
}

export default function Index() {
  const todos = useLoaderData<typeof loader>();
  const fetcher = useFetcher();

  return (
    <div className="container mx-auto p-4">
      <Card className="mx-auto w-full max-w-2xl">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>TODO List</CardTitle>
            <Button asChild>
              <NavLink to="/examples/todos/add-todo">
                <PlusCircle className="mr-2 h-4 w-4" /> Add Todo
              </NavLink>
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <ul className="space-y-4">
            {todos.map(todo => (
              <li
                key={todo.id}
                className="flex items-center justify-between rounded-md border p-4"
              >
                <div className="flex items-center space-x-4">
                  <fetcher.Form method="post">
                    <input type="hidden" name="intent" value="toggle" />
                    <input type="hidden" name="id" value={todo.id} />
                    <input
                      type="hidden"
                      name="completed"
                      value={String(todo.completed)}
                    />
                    <Checkbox
                      id={`todo-${todo.id}`}
                      checked={todo.completed}
                      onCheckedChange={e => {
                        if (e.target && e.target.form) {
                          fetcher.submit(e.target.form);
                        }
                      }}
                    />
                  </fetcher.Form>
                  <Label
                    htmlFor={`todo-${todo.id}`}
                    className={`${
                      todo.completed ? 'text-muted-foreground line-through' : ''
                    }`}
                  >
                    {todo.title}
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Button variant="ghost" size="icon" asChild>
                    <NavLink to={`/examples/todos/edit-todo/${todo.id}`}>
                      <Pencil className="h-4 w-4" />
                    </NavLink>
                  </Button>
                  <fetcher.Form method="post">
                    <input type="hidden" name="intent" value="delete" />
                    <input type="hidden" name="id" value={todo.id} />
                    <Button variant="ghost" size="icon" type="submit">
                      <Trash2 className="text-destructive h-4 w-4" />
                    </Button>
                  </fetcher.Form>
                </div>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
