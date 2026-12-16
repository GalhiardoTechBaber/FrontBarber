import { useNavigate, useParams } from "react-router-dom";
import { raiz } from "../../app/loja";
import { ButtonLink } from "../../components/ButtonLink";
import { Espera } from "../../components/Espera";
import { Formulario, Campo, valor } from "../../components/Formulario";
import { Panel, PageHeading, ProfessionalCard, Badge } from "../../components/FrontUI";
import { consultar } from "../../lib/consultar";
import { useConsulta } from "../../lib/useConsulta";
import { Grade } from "../configuracoes/Grade";
import { type Config } from "../configuracoes/tipos";
import { type Servico } from "../servicos/tipos";
import { type Profissional } from "./tipos";

export function Profissionais({ editor = false }: { editor?: boolean }) {
  const { id } = useParams(),
    nav = useNavigate(),
    lista = useConsulta<Profissional[]>("/gestao/profissionais", "equipe"),
    serv = useConsulta<Servico[]>("/gestao/servicos", "equipe"),
    cfg = useConsulta<Config>("/gestao/configuracoes", "equipe");
  const path = raiz + "/admin/profissionais",
    p = lista.data?.find((x) => x.id === id);
  if (!lista.data || !serv.data || !cfg.data)
    return <Espera erro={lista.erro || serv.erro || cfg.erro} />;
  if (!editor)
    return (
      <>
        <PageHeading title="Profissionais">
          <ButtonLink to={path + "/novo"}>Cadastrar profissional</ButtonLink>
        </PageHeading>
        <div className="admin-grid">
          {lista.data.map((x) => (
            <Panel className="catalog-entry" key={x.id}>
              <ProfessionalCard name={x.nome} specialty={x.especialidade} />
              <Badge status={x.ativo ? "Ativo" : "Inativo"} />
              <ButtonLink variant="secondary" to={path + "/" + x.id}>
                Editar profissional
              </ButtonLink>
            </Panel>
          ))}
        </div>
      </>
    );
  if (id && !p) return <p>Profissional não encontrado.</p>;
  return (
    <>
      <PageHeading title={p ? "Editar profissional" : "Cadastrar profissional"} />
      <Formulario
        enviar={async (f) => {
          await consultar(
            "/gestao/profissionais" + (p ? "/" + p.id : ""),
            "equipe",
            p ? "PUT" : "POST",
            {
              nome: valor(f, "nome"),
              email: valor(f, "email"),
              senha: valor(f, "senha"),
              especialidade: valor(f, "especialidade"),
              ativo: f.has("ativo"),
              foto_path: p?.foto_path,
              servicoIds: f.getAll("servicos"),
              horarios: JSON.parse(valor(f, "horarios")),
            },
          );
          nav(path);
        }}
      >
        <Campo nome="nome" titulo="Nome" valor={p?.nome} />
        <Campo nome="email" titulo="E-mail" tipo="email" valor={p?.email} />
        {!p && <Campo nome="senha" titulo="Senha inicial (mínimo 12 caracteres)" tipo="password" />}
        <Campo
          nome="especialidade"
          titulo="Especialidade"
          valor={p?.especialidade}
          obrigatorio={false}
        />
        <label className="opcao">
          <input type="checkbox" name="ativo" defaultChecked={p?.ativo ?? true} />
          Profissional ativo
        </label>
        <fieldset>
          <legend>Serviços atendidos</legend>
          {serv.data.map((s) => (
            <label className="opcao" key={s.id}>
              <input
                type="checkbox"
                name="servicos"
                value={s.id}
                defaultChecked={p?.servicos.includes(s.id) ?? false}
              />
              {s.nome}
            </label>
          ))}
        </fieldset>
        <Grade horarios={p ? p.horarios : cfg.data.horarios} />
      </Formulario>
    </>
  );
}
