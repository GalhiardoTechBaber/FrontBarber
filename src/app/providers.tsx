import { RouterProvider } from "react-router-dom";
import { router } from "./router";
import { DemoProvider } from "./demo";
export function AppProviders() {
  if (import.meta.env.VITE_MODO_DEMO !== "true") return <RouterProvider router={router} />;
  return (
    <DemoProvider>
      <RouterProvider router={router} />
    </DemoProvider>
  );
}
