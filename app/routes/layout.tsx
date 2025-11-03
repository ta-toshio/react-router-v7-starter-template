import { Outlet } from 'react-router';

export default function Layout() {
  return (
    <main className="flex flex-col items-center justify-center gap-8 pt-16 pb-4">
      <Outlet />
    </main>
  );
}
