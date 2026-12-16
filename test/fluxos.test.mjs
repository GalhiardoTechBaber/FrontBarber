import test, { before, after } from "node:test";
import assert from "node:assert/strict";
import { createServer } from "vite";
import { matchRoutes } from "react-router-dom";

// Vite carrega os mesmos módulos TS e TSX usados no navegador. Nenhuma porta é aberta.
let vite;
before(async () => {
  globalThis.location = new URL("https://loja.test");
  globalThis.window = new EventTarget();
  vite = await createServer({
    configFile: false,
    envDir: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    define: { "import.meta.env.VITE_API_URL": JSON.stringify("/api") },
  });
});
after(async () => {
  await vite.close();
  delete globalThis.window;
  delete globalThis.location;
});
const carregar = (path) => vite.ssrLoadModule("/src/" + path);

test("um link de recuperação de outra loja é rejeitado antes de enviar a senha", async (t) => {
  const { definirSenhaPeloLink } = await carregar("features/auth/recuperacao.ts");
  const enviar = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 }),
  );
  location.hash = "dominio=outra.test&token=teste";
  try {
    await assert.rejects(definirSenhaPeloLink("redefinir", "senha-de-teste"), /esta barbearia/);
    assert.equal(enviar.mock.callCount(), 0);
  } finally {
    location.hash = "";
  }
});

test("reserva, balcão e remarcação mantêm os caminhos e o corpo da requisição", async (t) => {
  const { salvarReserva } = await carregar("features/agendamento/api.ts");
  const enviar = t.mock.method(globalThis, "fetch", async () => Response.json({ id: "nova" }));
  const pedido = {
    nome: "Teste",
    telefone: "11999999999",
    inicio: "2099-05-11T13:00:00Z",
    profissionalId: "p",
    servicoIds: ["s2", "s1"],
  };
  for (const [papel, prefixo] of [
    ["cliente", "/clientes/me"],
    ["equipe", "/gestao"],
  ]) {
    for (const id of [undefined, "original"]) {
      await salvarReserva(papel, pedido, id);
      const [url, opcoes] = enviar.mock.calls.at(-1).arguments;
      const sufixo = id ? "/original/reagendar" : "";
      assert.equal(url, "/api/lojas/loja.test" + prefixo + "/agendamentos" + sufixo);
      assert.equal(opcoes.method, "POST");
      assert.deepEqual(JSON.parse(opcoes.body), pedido);
    }
  }
});

test("os links públicos, atalhos e páginas protegidas continuam nos dois mapas", async () => {
  const { rotasConectadas } = await carregar("app/rotasConectadas.tsx");
  const { rotasDemo } = await carregar("app/rotasDemo.tsx");
  const pagina = (rotas, path) => matchRoutes(rotas, path)?.at(-1).route.element.type.name;
  for (const raiz of ["", "/estacao11"]) {
    for (const [path, nome] of Object.entries({
      "/agendar": "Reserva",
      "/entrar": "Acesso",
      "/confirmar-email": "Acesso",
      "/recuperar-senha/nova": "Acesso",
      "/meus-agendamentos/id/remarcar": "Agenda",
      "/admin": "Dashboard",
      "/admin/servicos/novo": "Servicos",
      "/admin/profissionais/id": "Profissionais",
      "/admin/configuracoes/horarios": "Configuracoes",
      "/admin/agenda/novo": "Agenda",
      "/admin/comissoes/taxas/id": "Financeiro",
      "/profissional/bloqueios": "Bloqueios",
      "/profissional/resultados": "Financeiro",
    }))
      assert.equal(pagina(rotasConectadas, raiz + path), nome, raiz + path);
  }
  assert.equal(pagina(rotasDemo, "/estacao11/agendar/horario"), "BookingFlow");
  assert.equal(pagina(rotasDemo, "/estacao11/demonstracao"), "DemoScenarios");
  assert.equal(pagina(rotasDemo, "/estacao11/admin/agenda"), "AdminAgenda");
  assert.equal(pagina(rotasDemo, "/admin"), "LegacyRoute");
});

test("uma escrita envia cookie e CSRF, trata 204 e atualiza o catálogo", async (t) => {
  const { consultar } = await carregar("lib/consultar.ts");
  const alterado = t.mock.fn();
  window.addEventListener("catalogo-alterado", alterado, { once: true });
  const enviar = t.mock.method(
    globalThis,
    "fetch",
    async () => new Response(null, { status: 204 }),
  );
  assert.equal(await consultar("/gestao/servicos", "equipe", "POST", { nome: "Barba" }), undefined);
  const [url, opcoes] = enviar.mock.calls[0].arguments;
  assert.equal(url, "/api/lojas/loja.test/gestao/servicos");
  assert.equal(opcoes.credentials, "include");
  assert.equal(opcoes.headers.get("X-Barbearia-CSRF"), "1");
  assert.equal(opcoes.headers.get("Content-Type"), "application/json");
  assert.deepEqual(JSON.parse(opcoes.body), { nome: "Barba" });
  assert.equal(alterado.mock.callCount(), 1);
});

test("um 401 atrasado não encerra o novo login nem a sessão de outro perfil", async (t) => {
  const { consultar } = await carregar("lib/consultar.ts");
  const { definirSessao, temSessao } = await carregar("features/auth/sessao.ts");
  definirSessao("cliente", true);
  definirSessao("equipe", true);
  const pendente = Promise.withResolvers();
  t.mock.method(globalThis, "fetch", () => pendente.promise);
  const antiga = consultar("/clientes/me", "cliente");
  definirSessao("cliente", true);
  pendente.resolve(Response.json({ erro: "Entre novamente." }, { status: 401 }));
  await assert.rejects(antiga, { status: 401, message: "Entre novamente." });
  assert.ok(temSessao("cliente"));
  await assert.rejects(consultar("/clientes/me", "cliente"), { status: 401 });
  assert.equal(temSessao("cliente"), false);
  assert.ok(temSessao("equipe"));
});

test("histórico respeita o mês no fuso da loja e busca por serviço", async () => {
  const { filtrarAtendimentos } = await carregar("features/agenda/filtrarAtendimentos.ts");
  const lista = [
    {
      cliente: "João",
      profissional: "Rafa",
      servicos: [{ nome: "Barba" }],
      inicio: "2026-05-01T01:00:00Z",
      status: "concluido",
    },
  ];
  const filtro = {
    equipe: false,
    detalhe: false,
    historico: true,
    mes: "2026-04",
    status: "",
    busca: "BARBA",
    fuso: "America/Sao_Paulo",
  };
  assert.deepEqual(filtrarAtendimentos(lista, filtro), lista);
  assert.deepEqual(filtrarAtendimentos(lista, { ...filtro, mes: "2026-05" }), []);
});

test("o cartão do catálogo e o resumo usam o mesmo preço em reais", async () => {
  const { paraCartao } = await carregar("features/catalogo/catalogo.ts");
  const { summarizeServices } = await carregar("features/servicos/services.ts");
  const { centavos, preco } = await carregar("lib/dinheiro.ts");
  const servicos = [1010, 2020].map((preco_centavos, id) =>
    paraCartao({ id: String(id), nome: "Item " + id, preco_centavos, duracao_minutos: 30 }),
  );
  const total = summarizeServices(servicos, ["0", "1"]);
  assert.equal(total.duration, 60);
  assert.equal(centavos(String(total.price)), 3030);
  assert.match(preco("3030"), /30,30/);
});
