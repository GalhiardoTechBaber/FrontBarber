import { Espera } from "../../components/Espera";
import { Panel } from "../../components/FrontUI";
import { useConsulta } from "../../lib/useConsulta";
import { Acesso } from "./Acesso";

export function AlterarSenhaCliente() {
  const { data, erro } = useConsulta<{ usa_google: boolean }>("/clientes/me", "cliente");
  if (!data) return <Espera erro={erro} />;
  if (!data.usa_google) return <Acesso modo="alterar" />;
  return (
    <Panel>
      <h1>Senha da conta Google</h1>
      <p>Você entra nesta barbearia com o Google. A senha é gerenciada na sua Conta Google.</p>
      <a href="https://myaccount.google.com/security">Abrir segurança da Conta Google</a>
    </Panel>
  );
}
