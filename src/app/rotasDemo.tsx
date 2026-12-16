import { Navigate, useLocation, type RouteObject } from "react-router-dom";
import { ButtonLink } from "../components/ButtonLink";
import { AdminAgenda } from "../features/agenda/demo/AdminAgenda";
import { AdminBookingDetails } from "../features/agenda/demo/AdminBookingDetails";
import { AdminBookingForm } from "../features/agenda/demo/AdminBookingForm";
import { AdminBookings } from "../features/agenda/demo/AdminBookings";
import { AppointmentDetails } from "../features/agendamento/demo/AppointmentDetails";
import { AppointmentsPage } from "../features/agendamento/demo/AppointmentsPage";
import { BookingFlow } from "../features/agendamento/demo/BookingFlow";
import { AuthPage } from "../features/auth/demo/AuthPage";
import { DemoScenarios } from "../features/barbearia/demo/DemoScenarios";
import { LandingPage } from "../features/barbearia/demo/LandingPage";
import { AdminSettings } from "../features/configuracoes/demo/AdminSettings";
import { AdminCommission } from "../features/financeiro/demo/AdminCommission";
import { CommissionRateEditor } from "../features/financeiro/demo/CommissionRateEditor";
import { CommissionRates } from "../features/financeiro/demo/CommissionRates";
import { ProfessionalResults } from "../features/financeiro/demo/ProfessionalResults";
import { AdminDashboard } from "../features/painel/demo/AdminDashboard";
import {
  AdminProfessionals,
  ProfessionalEditor,
} from "../features/profissionais/demo/AdminProfessionals";
import { AdminServices, ServiceEditor } from "../features/servicos/demo/AdminServices";
import { AdminLayout } from "../layouts/demo/AdminLayout";
import { PublicLayout } from "../layouts/demo/PublicLayout";

function LegacyRoute() {
  const { pathname, search, hash } = useLocation();
  if (
    /^\/(admin|agendar|meus-agendamentos|entrar|criar-conta|recuperar-senha|profissional)(\/|$)/.test(
      pathname,
    )
  ) {
    return <Navigate replace to={"/estacao11" + pathname + search + hash} />;
  }
  return (
    <main className="page-container route-page">
      <h1>Página não encontrada</h1>
      <ButtonLink to="/">Voltar à plataforma</ButtonLink>
    </main>
  );
}

export const rotasDemo: RouteObject[] = [
  {
    element: <PublicLayout />,
    children: [
      { path: "/estacao11/demonstracao", element: <DemoScenarios /> },
      { path: "/estacao11", element: <LandingPage /> },
      { path: "/estacao11/agendar/:step?", element: <BookingFlow /> },
      { path: "/estacao11/meus-agendamentos", element: <AppointmentsPage /> },
      {
        path: "/estacao11/meus-agendamentos/:id/:action?",
        element: <AppointmentDetails />,
      },
      {
        path: "/estacao11/entrar",
        element: <AuthPage key="login" mode="login" />,
      },
      {
        path: "/estacao11/criar-conta",
        element: <AuthPage key="signup" mode="signup" />,
      },
      {
        path: "/estacao11/recuperar-senha",
        element: <AuthPage key="recover" mode="recover" />,
      },
      {
        path: "/estacao11/recuperar-senha/enviado",
        element: <AuthPage key="sent" mode="sent" />,
      },
      {
        path: "/estacao11/recuperar-senha/email",
        element: <AuthPage key="email" mode="email" />,
      },
      {
        path: "/estacao11/recuperar-senha/nova",
        element: <AuthPage key="reset" mode="reset" />,
      },
      {
        path: "/estacao11/recuperar-senha/expirado",
        element: <AuthPage key="expired" mode="expired" />,
      },
      {
        path: "/estacao11/recuperar-senha/concluido",
        element: <AuthPage key="resetDone" mode="resetDone" />,
      },
      {
        path: "/estacao11/admin/entrar",
        element: <AuthPage key="admin" mode="admin" />,
      },
      {
        path: "/estacao11/profissional",
        element: <AuthPage key="worker" mode="worker" />,
      },
      {
        path: "/estacao11/profissional/resultados",
        element: <ProfessionalResults />,
      },
      {
        path: "/estacao11/*",
        element: (
          <section className="page-container route-page">
            <h1>Página não encontrada</h1>
            <ButtonLink to="/estacao11">Voltar ao início</ButtonLink>
          </section>
        ),
      },
    ],
  },
  {
    path: "/estacao11/admin",
    element: <AdminLayout />,
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "agenda", element: <AdminAgenda /> },
      { path: "agenda/novo", element: <AdminBookingForm /> },
      { path: "agendamentos", element: <AdminBookings /> },
      { path: "agendamentos/:id", element: <AdminBookingDetails /> },
      { path: "profissionais", element: <AdminProfessionals /> },
      {
        path: "profissionais/novo",
        element: <ProfessionalEditor key="new-pro" />,
      },
      { path: "profissionais/:id", element: <ProfessionalEditor /> },
      { path: "servicos", element: <AdminServices /> },
      { path: "servicos/novo", element: <ServiceEditor key="new-service" /> },
      { path: "servicos/:id", element: <ServiceEditor /> },
      { path: "configuracoes", element: <AdminSettings key="settings" /> },
      {
        path: "configuracoes/horarios",
        element: <AdminSettings key="hours" hours />,
      },
      { path: "configuracoes/inicio", element: <AdminDashboard setup /> },
      { path: "comissoes", element: <AdminCommission /> },
      { path: "comissoes/taxas", element: <CommissionRates /> },
      { path: "comissoes/taxas/:id", element: <CommissionRateEditor /> },
    ],
  },
  { path: "*", element: <LegacyRoute /> },
];
