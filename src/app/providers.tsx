import { RouterProvider } from "react-router-dom";
import { DemoProvider } from "../demo/DemoProvider";
import { modoDemo, router } from "./router";

export function AppProviders() {
  if (!modoDemo) return <RouterProvider router={router} />;
  return (
    <DemoProvider>
      <RouterProvider router={router} />
    </DemoProvider>
  );
}
