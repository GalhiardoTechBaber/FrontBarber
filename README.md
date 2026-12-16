# Barbearia Estação 11

O React usa a API Express por padrão. Em desenvolvimento, o Vite encaminha `/api` para a porta 3000. Em produção, configure `VITE_API_URL` antes do build. Cada domínio utiliza o catálogo da sua barbearia.

- `/agendar` cria uma reserva. Com uma sessão de cliente aberta, a reserva aparece em `/estacao11/meus-agendamentos`.
- `/profissional` abre a agenda, os bloqueios e os resultados do barbeiro.
- `/estacao11/admin` abre o painel, cadastros, expediente, pagamentos e comissões com uma conta de gestor.
- `/estacao11/recuperar-senha/nova` recebe o link de redefinição quando o servidor tiver SMTP configurado.

Para usar o protótipo com dados locais descrito abaixo, inicie o Vite com `VITE_MODO_DEMO=true`.


Frontend em React + TypeScript + Vite, com React Router e CSS comum. Usa IBM Plex Sans na interface e Barlow Semi Condensed Bold nos títulos da landing, com arquivos locais do Fontsource.

## Rodar

```sh
npm install
npm run dev
```

Abra o endereço exibido pelo Vite. `npm run build` verifica os tipos e gera `dist/`. `npm run preview` abre a versão de produção. A hospedagem deve redirecionar rotas desconhecidas para `index.html`.

## Como seguir as chamadas

[main.tsx](src/main.tsx) monta [AppProviders](src/app/providers.tsx). [router.tsx](src/app/router.tsx) lê `VITE_MODO_DEMO` e escolhe [rotasConectadas](src/app/rotasConectadas.tsx) ou [rotasDemo](src/app/rotasDemo.tsx). A página comercial em `/` é comum aos dois modos.

### Da tela ao banco

1. Procure `agendar/:step?` em `rotasConectadas.tsx`. [LayoutLoja](src/layouts/LayoutLoja.tsx) restaura as sessões e carrega o catálogo. [Reserva](src/features/agendamento/Reserva.tsx) mostra o acesso ou o formulário conforme a sessão do cliente.
2. [ReservaPublica](src/features/agendamento/ReservaPublica.tsx) desenha as etapas. O botão de confirmação dispara o formulário. Siga `confirmar` em [useReserva](src/features/agendamento/useReserva.ts) até `salvarReserva` em [agendamento/api.ts](src/features/agendamento/api.ts). A mesma função escolhe o endereço para remarcar quando há um ID de reserva.
3. [consultar](src/lib/consultar.ts) acrescenta o domínio, serializa o corpo e acompanha a versão da sessão. [api](src/lib/api.ts) chama `fetch` com cookies e adiciona o cabeçalho CSRF nas escritas. Para leituras associadas à tela, [useConsulta](src/lib/useConsulta.ts) cancela requisições antigas.
4. Na pasta do backend, abra `src/http/rotasBarbearia.ts` e depois `src/agendamentos/rotas.ts`. Siga `doCliente` até `AgendamentoService.criar` e `AgendamentoRepository.reservar`. O PostgreSQL devolve o ID e o navegador abre os detalhes da reserva.

### Onde mudar cada funcionalidade

| Assunto | Arquivos de entrada |
| --- | --- |
| Login, cadastro e senha | [Acesso](src/features/auth/Acesso.tsx), [useAcesso](src/features/auth/useAcesso.ts) e [recuperacao](src/features/auth/recuperacao.ts) |
| Perfis e acesso da equipe | [useSessao](src/features/auth/useSessao.ts), [Protegida](src/features/auth/Protegida.tsx) e [AreaEquipe](src/layouts/AreaEquipe.tsx) |
| Loja e catálogo | [Inicio](src/features/catalogo/Inicio.tsx) e [useCatalogo](src/features/catalogo/useCatalogo.ts) |
| Agenda e histórico | [Agenda](src/features/agenda/Agenda.tsx), [useAgenda](src/features/agenda/useAgenda.ts), [Atendimento](src/features/agenda/Atendimento.tsx) e [Bloqueios](src/features/bloqueios/Bloqueios.tsx) |
| Gestão | [Servicos](src/features/servicos/Servicos.tsx), [Profissionais](src/features/profissionais/Profissionais.tsx) e [Configuracoes](src/features/configuracoes/Configuracoes.tsx) |
| Indicadores e valores | [Dashboard](src/features/painel/Dashboard.tsx), [Financeiro](src/features/financeiro/Financeiro.tsx) e [dinheiro](src/lib/dinheiro.ts) |

As telas simuladas ficam em `demo/` dentro de cada funcionalidade. [DemoProvider](src/demo/DemoProvider.tsx) gerencia o estado local. [armazenamento.ts](src/demo/armazenamento.ts) seleciona os dados salvos e [disponibilidade.ts](src/features/agenda/demo/disponibilidade.ts) calcula os horários da demonstração.

## Testes locais

Com Node 24 e as dependências instaladas, rode `npm test` para verificar rotas, sessão, requisições, histórico e preços. Use `npm run build` para validar o TypeScript e gerar o site.

O teste opcional [reserva.py](test/reserva.py) usa Python com Playwright e Chrome instalado. Rode `python test/reserva.py` após o build conectado com `VITE_API_URL=/api`. O teste intercepta as requisições no próprio navegador e verifica a revisão, um conflito de horário e uma nova confirmação.

## Referência e escopo

Referência: [Barbearia Estação 11 no Figma](https://www.figma.com/design/DDsCeM7yRlxdz2JlKeB4AN/Barbearia-Estação-11). As variações de tamanho, preenchimento e seleção são estados de componentes reutilizáveis.

- Plataforma: abra `/` para ver a página comercial de agendamento, gestão e faturamento.
- Cliente de demonstração: abra `/estacao11` e use **Agendar horário**. O perfil Gabriel vem selecionado na primeira visita. Você também pode sair para testar o acesso e a reserva como visitante.
- Equipe: abra `/estacao11/admin` e selecione **Abrir demonstração**.
- Primeira configuração: em `/estacao11/admin/entrar`, selecione **Primeira configuração** para preparar uma agenda vazia. Os dados desse fluxo ficam separados da demonstração preenchida.
- Estados do protótipo: em `/estacao11/demonstracao`, escolha um cenário de cliente ou administração. Os dados dos cenários são temporários e exclusivos da aba.
- Profissional: abra `/estacao11/profissional` e escolha uma das contas de demonstração.

As reservas, o catálogo, a disponibilidade e as taxas são compartilhados entre os fluxos e persistem no navegador. O acesso, a recuperação de senha e os registros de pagamento são simulações locais. Não use credenciais ou dados reais. No modo conectado, o backend gerencia as sessões, as reservas e os e-mails.
