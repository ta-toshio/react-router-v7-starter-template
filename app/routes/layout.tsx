import {Outlet} from "react-router";

export default function Layout() {
  return (
    <main className="flex flex-col items-center justify-center pt-16 pb-4 gap-8">
      <Outlet />
    </main>
  )
}
