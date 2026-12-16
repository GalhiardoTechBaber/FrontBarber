import { useNavigate, useParams } from "react-router-dom";
import { raiz } from "../../app/loja";
import { ButtonLink } from "../../components/ButtonLink";
import { Espera } from "../../components/Espera";
import { Formulario, Campo, valor } from "../../components/Formulario";
import { Panel, PageHeading, Badge } from "../../components/FrontUI";
import { consultar } from "../../lib/consultar";
import { centavos } from "../../lib/dinheiro";
import { useConsulta } from "../../lib/useConsulta";
import { paraCartao } from "../catalogo/catalogo";
import { ServiceCard } from "./ServiceCard";
import { type Servico } from "./tipos";

export function Servicos({ editor = false }: { editor?: boolean }) {
  const { id } = useParams(),
    nav = useNavigate(),
    { data, erro } = useConsulta<Servico[]>("/gestao/servicos", "equipe");
  const path = raiz + "/admin/servicos",
    s = data?.find((x) => x.id === id);
  if (!data) return <Espera erro={erro} />;
  if (!editor)
    return (
      <>
        <PageHeading title="Serviços">
          <ButtonLink to={path + "/novo"}>Cadastrar serviço</ButtonLink>
        </PageHeading>
        <div className="admin-grid">
          {data.map((s) => (
            <Panel className="catalog-entry" key={s.id}>
              <ServiceCard service={paraCartao(s)} />
              <Badge status={s.ativo ? "Ativo" : "Inativo"} />
              <ButtonLink variant="secondary" to={path + "/" + s.id}>
                Editar serviço
              </ButtonLink>
            </Panel>
          ))}
        </div>
      </>
    );
  if (id && !s) return <p>Serviço não encontrado.</p>;
  return (
    <>
      <PageHeading title={s ? "Editar serviço" : "Cadastrar serviço"} />
      <Formulario
        enviar={async (f) => {
          await consultar(
            "/gestao/servicos" + (s ? "/" + s.id : ""),
            "equipe",
            s ? "PUT" : "POST",
            {
              nome: valor(f, "nome"),
              descricao: valor(f, "descricao"),
              duracao_minutos: Number(valor(f, "min")),
              preco_centavos: centavos(valor(f, "preco")),
              ativo: f.has("ativo"),
              foto_path: s?.foto_path,
            },
          );
          nav(path);
        }}
      >
        <Campo nome="nome" titulo="Nome" valor={s?.nome} />
        <Campo nome="descricao" titulo="Descrição" obrigatorio={false} valor={s?.descricao} />
        <Campo
          nome="preco"
          titulo="Preço (R$)"
          tipo="number"
          min={0}
          step="0.01"
          valor={s && s.preco_centavos / 100}
        />
        <Campo
          nome="min"
          titulo="Duração em minutos"
          tipo="number"
          min={1}
          valor={s?.duracao_minutos}
        />
        <label className="opcao">
          <input type="checkbox" name="ativo" defaultChecked={s?.ativo ?? true} />
          Ativo
        </label>
      </Formulario>
    </>
  );
}
