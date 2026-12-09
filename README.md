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

## Estrutura

- `src/app`: rotas e providers.
- `src/components`: elementos compartilhados.
- `src/layouts`: layouts público e administrativo com navegação responsiva.
- `src/features/barbearia`: identidade, endereço e landing page.
- `src/features/servicos`: catálogo, cartões e edição administrativa.
- `src/features/agendamento`: reserva, revisão, histórico, alterações e cancelamento.
- `src/features/auth`: acesso, cadastro e recuperação simulados.
- `src/features/agenda`: dashboard, agenda e reservas da equipe.
- `src/features/profissionais`: equipe, comissões e resultados individuais.
- `src/lib/api.ts`: ponto de comunicação com o backend, configurável por `VITE_API_URL`.
- `src/styles`: tokens, estilos compartilhados e layouts responsivos.

## Referência e escopo

Referência: [Barbearia Estação 11 no Figma](https://www.figma.com/design/DDsCeM7yRlxdz2JlKeB4AN/Barbearia-Estação-11). As variações de tamanho, preenchimento e seleção são estados de componentes reutilizáveis.

- Plataforma: abra `/` para ver a página comercial de agendamento, gestão e faturamento.
- Cliente de demonstração: abra `/estacao11` e use **Agendar horário**. O perfil Gabriel vem selecionado na primeira visita. Você também pode sair para testar o acesso e a reserva como visitante.
- Equipe: abra `/estacao11/admin` e selecione **Abrir demonstração**.
- Primeira configuração: em `/estacao11/admin/entrar`, selecione **Primeira configuração** para preparar uma agenda vazia. Os dados desse fluxo ficam separados da demonstração preenchida.
- Estados do protótipo: em `/estacao11/demonstracao`, escolha um cenário de cliente ou administração. Os dados dos cenários são temporários e exclusivos da aba.
- Profissional: abra `/estacao11/profissional` e escolha uma das contas de demonstração.

As reservas, o catálogo, a disponibilidade e as taxas são compartilhados entre os fluxos e persistem no navegador. O acesso, a recuperação de senha e os registros de pagamento são simulações locais. Não use credenciais ou dados reais. A API e o envio de e-mails precisam ser conectados para produção.
