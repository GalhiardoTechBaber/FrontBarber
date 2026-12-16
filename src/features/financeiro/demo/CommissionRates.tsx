import { useSearchParams } from "react-router-dom";
import { ButtonLink } from "../../../components/ButtonLink";
import { Panel, PageHeading } from "../../../components/FrontUI";
import { useDemo } from "../../../demo/DemoProvider";
import { formatPrice } from "../../../lib/dinheiro";

export function CommissionRates() {
  const [params] = useSearchParams();
  const { data } = useDemo();
  return (
    <div className="admin-stack">
      <PageHeading title="Configuração de comissões">
        <ButtonLink to="/estacao11/admin/comissoes" variant="secondary">
          Voltar às comissões
        </ButtonLink>
      </PageHeading>
      {params.has("salvo") && (
        <p className="info-box" role="status">
          <strong>Taxa salva.</strong> O demonstrativo e a visão do profissional foram atualizados.
        </p>
      )}
      <Panel>
        <div className="table-scroll">
          <table>
            <thead>
              <tr>
                <th>Profissional</th>
                <th>Taxa</th>
                <th>Valor fixo</th>
                <th>Ação</th>
              </tr>
            </thead>
            <tbody>
              {data.professionals.map((pro) => (
                <tr key={pro.id}>
                  <th scope="row">{pro.name}</th>
                  <td>{pro.rate}%</td>
                  <td>{formatPrice(pro.fixed)}</td>
                  <td>
                    <ButtonLink
                      to={`/estacao11/admin/comissoes/taxas/${pro.id}`}
                      variant="secondary"
                    >
                      Editar taxa
                    </ButtonLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Panel>
      <div className="info-box">
        <strong>Aplicação da taxa</strong>
        <p>Alterações recalculam o mês em aberto. Meses fechados mantêm a taxa original.</p>
      </div>
    </div>
  );
}
