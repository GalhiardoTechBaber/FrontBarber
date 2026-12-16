import { Navigate, Link, useNavigate, Outlet } from "react-router-dom";
import { useDemo } from "../../demo/DemoProvider";
import { AdminShell } from "../AdminShell";

export function AdminLayout() {
  const { data, update, scenario } = useDemo();
  const nav = useNavigate();
  if (!data.admin) return <Navigate replace to="/estacao11/admin/entrar" />;
  return (
    <AdminShell
      name="Gabriel"
      onSignOut={() => {
        update((current) => ({ ...current, admin: false }));
        nav("/estacao11/admin/entrar");
      }}
    >
      <Outlet />
      {scenario && (
        <p className="scenario-back">
          <Link className="text-link" to="/estacao11/demonstracao">
            Voltar aos cenários
          </Link>
        </p>
      )}
    </AdminShell>
  );
}
