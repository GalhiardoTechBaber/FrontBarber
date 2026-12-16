import { useState } from "react";
import { Link } from "react-router-dom";
import { raiz } from "../../app/loja";
import { Espera } from "../../components/Espera";
import { Formulario, Campo, valor } from "../../components/Formulario";
import { PageHeading } from "../../components/FrontUI";
import { consultar } from "../../lib/consultar";
import { useConsulta } from "../../lib/useConsulta";
import { Grade } from "./Grade";
import { type Config } from "./tipos";

export function Configuracoes({ horarios = false }: { horarios?: boolean }) {
  const [versao, setVersao] = useState(0),
    [salvo, setSalvo] = useState(false),
    { data, erro } = useConsulta<Config>("/gestao/configuracoes", "equipe", versao);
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
          setVersao((x) => x + 1);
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
            <Campo nome="cor" titulo="Cor da loja" tipo="color" valor={data.cor_primaria} />
          </>
        )}
      </Formulario>
    </>
  );
}
