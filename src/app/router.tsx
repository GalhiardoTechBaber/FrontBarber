import { createBrowserRouter } from "react-router-dom";
import { ProductPage } from "../features/plataforma/ProductPage";
import { rotasConectadas } from "./rotasConectadas";
import { rotasDemo } from "./rotasDemo";
import "../features/agenda/agenda-conectada.css";

const commercialHome = { path: "/", element: <ProductPage /> };
export const modoDemo = import.meta.env.VITE_MODO_DEMO === "true";
export const router = createBrowserRouter([
  commercialHome,
  ...(modoDemo ? rotasDemo : rotasConectadas),
]);
