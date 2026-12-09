import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Campo, Espera, Formulario, valor } from "./Formulario";
import { Badge, PageHeading, Panel, ProfessionalCard } from "../../components/FrontUI";
import { ButtonLink } from "../../components/ButtonLink";
import { ServiceCard } from "../servicos/ServiceCard";
import {
  consultar,
  raiz,
  useConsulta,
  type Horario,
  type Servico,
  type Profissional,
} from "./loja";
const dias = [
  "Segunda",
  "Terça",
  "Quarta",
  "Quinta",
  "Sexta",
  "Sábado",
  "Domingo",
];
export function Grade({ horarios }: { horarios: Horario[] }) {
  const [itens, setItens] = useState(() =>
    horarios.map((h, i) => ({
      ...h,
      inicio: h.inicio.slice(0, 5),
      fim: h.fim.slice(0, 5),
      key: i,
    })),
  );
  function mudar(key: number, patch: Partial<Horario>) {
    setItens(itens.map((h) => (h.key === key ? { ...h, ...patch } : h)));
  }
  return (
    <fieldset>
      <legend>Intervalos de trabalho</legend>
      <input
        type="hidden"
        name="horarios"
        value={JSON.stringify(
          itens.map(({ dia_semana, inicio, fim }) => ({
            dia_semana,
            inicio,
            fim,
          })),
        )}
      />
      {itens.map((h) => (
        <div className="turno" key={h.key}>
          <label>
            Dia
            <select
              value={h.dia_semana}
              onChange={(e) =>
                mudar(h.key, { dia_semana: Number(e.target.value) })
              }
            >
              {dias.map((d, i) => (
                <option key={d} value={i + 1}>
                  {d}
                </option>
              ))}
            </select>
          </label>
          <label>
            Início
            <input
              type="time"
              required
              value={h.inicio}
              onChange={(e) => mudar(h.key, { inicio: e.target.value })}
            />
          </label>
          <label>
            Fim
            <input
              required
              type="time"
              value={h.fim}
              onChange={(e) => mudar(h.key, { fim: e.target.value })}
            />
          </label>
          <button
            type="button"
            onClick={() => setItens(itens.filter((x) => x.key !== h.key))}
          >
            Remover
          </button>
        </div>
      ))}
      <button
        type="button"
        onClick={() =>
          setItens([
            ...itens,
            {
              key: Math.max(-1, ...itens.map((h) => h.key)) + 1,
              dia_semana: 1,
              inicio: "08:00",
              fim: "18:00",
            },
          ])
        }
      >
        Adicionar intervalo
      </button>
    </fieldset>
  );
}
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
              <ServiceCard service={{
                id: s.id, title: s.nome, description: s.descricao,
                price: s.preco_centavos / 100, duration: s.duracao_minutos,
              }} />
              <Badge status={s.ativo ? "Ativo" : "Inativo"} />
              <ButtonLink variant="secondary" to={path + "/" + s.id}>Editar serviço</ButtonLink>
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
              preco_centavos: Math.round(Number(valor(f, "preco")) * 100),
              ativo: f.has("ativo"),
              foto_path: s?.foto_path,
            },
          );
          nav(path);
        }}
      >
        <Campo nome="nome" titulo="Nome" valor={s?.nome} />
        <Campo
          nome="descricao"
          titulo="Descrição"
          obrigatorio={false}
          valor={s?.descricao}
        />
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
          <input
            type="checkbox"
            name="ativo"
            defaultChecked={s?.ativo ?? true}
          />
          Ativo
        </label>
      </Formulario>
    </>
  );
}
type Config = {
  nome: string;
  telefone: string;
  endereco: string;
  fuso: string;
  cor_primaria: string;
  horarios: Horario[];
};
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
              <ButtonLink variant="secondary" to={path + "/" + x.id}>Editar profissional</ButtonLink>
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
        {!p && (
          <Campo
            nome="senha"
            titulo="Senha inicial (mínimo 12 caracteres)"
            tipo="password"
          />
        )}
        <Campo
          nome="especialidade"
          titulo="Especialidade"
          valor={p?.especialidade}
          obrigatorio={false}
        />
        <label className="opcao">
          <input
            type="checkbox"
            name="ativo"
            defaultChecked={p?.ativo ?? true}
          />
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
export function Configuracoes({ horarios = false }: { horarios?: boolean }) {
  const [v, setV] = useState(0),
    [salvo, setSalvo] = useState(false),
    { data, erro } = useConsulta<Config>("/gestao/configuracoes", "equipe", v);
  if (!data) return <Espera erro={erro} />;
  return (
    <>
      <PageHeading title={horarios ? "Horários de atendimento" : "Configurações da barbearia"} />
      <Link to={raiz + "/admin/configuracoes" + (horarios ? "" : "/horarios")}>
        {horarios ? "Dados da loja" : "Editar expediente"}
      </Link>
      {salvo && <p role="status">Alterações salvas.</p>}
      <Formulario
        enviar={async (f) => {
          setSalvo(false);
          await consultar(
            horarios ? "/gestao/expediente" : "/gestao/configuracoes",
            "equipe",
            "PUT",
            horarios
              ? {
                  horarios: JSON.parse(valor(f, "horarios")),
                  aplicarAEquipe: f.has("equipe"),
                }
              : {
                  nome: valor(f, "nome"),
                  endereco: valor(f, "endereco"),
                  telefone: valor(f, "telefone"),
                  fuso: valor(f, "fuso"),
                  cor_primaria: valor(f, "cor"),
                },
          );
          setSalvo(true);
          setV((x) => x + 1);
        }}
      >
        {horarios ? (
          <>
            <Grade horarios={data.horarios} />
            <label className="opcao">
              <input type="checkbox" name="equipe" />
              Aplicar estes horários também aos profissionais existentes
            </label>
          </>
        ) : (
          <>
            <Campo nome="nome" titulo="Nome da loja" valor={data.nome} />
            <Campo
              nome="telefone"
              titulo="Telefone"
              valor={data.telefone || ""}
              obrigatorio={false}
            />
            <Campo
              nome="endereco"
              titulo="Endereço"
              valor={data.endereco || ""}
              obrigatorio={false}
            />
            <Campo nome="fuso" titulo="Fuso horário" valor={data.fuso} />
            <Campo
              nome="cor"
              titulo="Cor da loja"
              tipo="color"
              valor={data.cor_primaria}
            />
          </>
        )}
      </Formulario>
    </>
  );
}
