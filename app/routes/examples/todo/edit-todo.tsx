import { useForm } from '@conform-to/react';
import { parseWithZod } from '@conform-to/zod/v4';
import type { ActionFunctionArgs, LoaderFunctionArgs } from 'react-router';
import {
  redirect,
  Form,
  useActionData,
  useLoaderData,
  NavLink,
} from 'react-router';

import { Button } from '~/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '~/components/ui/card';
import { Input } from '~/components/ui/input';
import { Label } from '~/components/ui/label';
import { getTodo, updateTodo, TodoSchema } from '~/lib/todo';

export async function loader({ params }: LoaderFunctionArgs) {
  const todo = getTodo(params.id as string);
  if (!todo) {
    throw new Response('Not Found', { status: 404 });
  }
  return todo;
}

export async function action({ request, params }: ActionFunctionArgs) {
  const formData = await request.formData();
  const submission = parseWithZod(formData, { schema: TodoSchema });

  if (submission.status !== 'success') {
    return submission.reply();
  }

  updateTodo(params.id as string, submission.value);

  return redirect('/examples/todos');
}

export default function EditTodoRoute() {
  const todo = useLoaderData<typeof loader>();
  const lastResult = useActionData<typeof action>();
  const [form, fields] = useForm({
    lastResult,
    defaultValue: todo,
    onValidate({ formData }) {
      return parseWithZod(formData, { schema: TodoSchema });
    },
    shouldValidate: 'onBlur',
  });

  return (
    <div className="container mx-auto p-4">
      <Card className="mx-auto w-full max-w-md">
        <CardHeader>
          <CardTitle>Edit Todo</CardTitle>
        </CardHeader>
        <CardContent>
          <Form method="post" id={form.id} onSubmit={form.onSubmit}>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor={fields.title.id}>Title</Label>
                <Input
                  id={fields.title.id}
                  name={fields.title.name}
                  defaultValue={fields.title.initialValue}
                />
                <div className="text-destructive text-sm">
                  {fields.title.errors}
                </div>
              </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" asChild>
                  <NavLink to="/examples/todos">Cancel</NavLink>
                </Button>
                <Button type="submit">Save Changes</Button>
              </div>
            </div>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
