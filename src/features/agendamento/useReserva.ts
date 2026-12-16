import { useEffect, useRef, useState, type FormEvent } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { raiz } from "../../app/loja";
import { ApiError } from "../../lib/api";
import { consultarHorarios, salvarReserva } from "./api";
import { validDate, dataLoja } from "../../lib/datas";
import { type Papel } from "../auth/sessao";
import { type Catalogo, paraCartao } from "../catalogo/catalogo";
import { summarizeServices } from "../servicos/services";
import { type Ficha } from "./tipos";

const mensagem = (e: unknown) => (e instanceof Error ? e.message : "Falha ao conectar à API.");

export type OpcoesReserva = {
  catalogo: Catalogo;
  contexto?: "publico" | "cliente" | "gestao";
  reservaId?: string;
  reservaOriginal?: Ficha;
};

export function useReserva({
  catalogo,
  contexto = "publico",
  reservaId,
  reservaOriginal,
}: OpcoesReserva) {
  const nav = useNavigate();
  const [query] = useSearchParams();
  const [etapa, setEtapa] = useState(0);
  const papel: Papel = contexto === "gestao" ? "equipe" : "cliente";
  const precisaContato = !reservaId && papel !== "cliente";
  const [ids, setIds] = useState(
    () =>
      reservaOriginal?.servicos
        .map((s) => s.id)
        .filter((id) => catalogo.servicos.some((s) => s.id === id)) || [],
  );
  const [profissional, setProfissional] = useState(reservaOriginal?.profissional_id || "");
  const [dia, setDia] = useState(() => {
    const min = dataLoja(catalogo.fuso);
    const requested = query.get("data");
    return validDate(requested) && requested >= min ? requested : min;
  });
  const [inicio, setInicio] = useState("");
  const [horarios, setHorarios] = useState<string[]>();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState("");
  const [versao, setVersao] = useState(0);
  const enviandoReserva = useRef(false);
  const servicos = catalogo.servicos.map(paraCartao);
  const total = summarizeServices(servicos, ids);
  const profissionalFixo =
    contexto === "gestao" && location.pathname.includes("/profissional/")
      ? reservaOriginal?.profissional_id
      : undefined;
  const profissionais = catalogo.profissionais.filter(
    (p) =>
      (!profissionalFixo || profissionalFixo === p.id) &&
      ids.every((id) => p.servicos.includes(id)),
  );
  const pro =
    profissionais.find((p) => p.id === profissional)?.id ||
    (profissionais.length === 1 ? profissionais[0].id : "");
  const podeConsultar = etapa >= 2;
  useEffect(() => {
    const ac = new AbortController();
    setHorarios(undefined);
    setInicio("");
    if (podeConsultar && ids.length && pro && dia) {
      consultarHorarios(dia, pro, ids, ac.signal)
        .then((value) => {
          if (!ac.signal.aborted) setHorarios(value);
        })
        .catch((e) => {
          if (!ac.signal.aborted) setErro(mensagem(e));
        });
    }
    return () => ac.abort();
  }, [ids, pro, dia, versao, podeConsultar]);
  async function confirmar(e: FormEvent) {
    e.preventDefault();
    if (enviandoReserva.current || !horarios?.includes(inicio) || etapa !== 3) return;
    enviandoReserva.current = true;
    setEnviando(true);
    setErro("");
    try {
      const dados = await salvarReserva(
        papel,
        {
          nome,
          telefone,
          inicio,
          profissionalId: pro,
          servicoIds: ids,
        },
        reservaId,
      );
      const detalhe =
        papel === "cliente"
          ? "/meus-agendamentos/"
          : location.pathname.includes("/profissional/")
            ? "/profissional/agendamentos/"
            : "/admin/agendamentos/";
      nav(raiz + detalhe + dados.id);
    } catch (e) {
      setErro(mensagem(e));
      if (e instanceof ApiError && [409, 422].includes(e.status)) {
        setVersao((v) => v + 1);
        setEtapa(2);
      }
    } finally {
      enviandoReserva.current = false;
      setEnviando(false);
    }
  }
  const profissionalNome = profissionais.find((p) => p.id === pro)?.nome;
  const pronto = [ids.length > 0, Boolean(pro), !!horarios?.includes(inicio)][etapa];
  function escolherDia(dia: string) {
    setErro("");
    setDia(dia);
    setInicio("");
  }

  function irParaEtapa(destino: number) {
    setErro("");
    setEtapa(destino);
    window.scrollTo(0, 0);
  }

  return {
    etapa,
    ids,
    setIds,
    profissionais,
    pro,
    setProfissional,
    dia,
    escolherDia,
    inicio,
    setInicio,
    horarios,
    nome,
    setNome,
    telefone,
    setTelefone,
    enviando,
    erro,
    servicos,
    total,
    profissionalNome,
    precisaContato,
    confirmar,
    pronto,
    irParaEtapa,
  };
}
