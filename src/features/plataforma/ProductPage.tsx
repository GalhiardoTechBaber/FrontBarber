import { BookingJourney } from "./BookingJourney";
import { formatPrice } from "../../lib/dinheiro";
import { Link } from "react-router-dom";
import { Icon } from "../../components/Icon";
import "@fontsource/barlow-semi-condensed/latin-700.css";
import "./product.css";

const salesEmail = "galhiardotech@gmail.com";
const whatsappMessage = new URLSearchParams({
  text: "Olá! Quero saber mais sobre o sistema de agendamento para minha barbearia.",
});
const whatsappUrl = `https://wa.me/5511950869006?${whatsappMessage}`;

const exampleDay = [
  { time: "09:00", client: "João", service: "Corte", origin: "Pelo link" },
  { time: "09:30", client: "Livre", service: "", origin: "" },
  { time: "10:00", client: "Caio", service: "Corte e barba", origin: "No balcão" },
];

const questions = [
  {
    question: "Onde posso colocar meu link de reservas?",
    answer: "Na bio do Instagram, na conversa do WhatsApp ou no site da barbearia. Quem abre o link pode consultar os serviços e escolher um horário disponível pelo celular.",
  },
  {
    question: "Ainda posso marcar horário por telefone ou no balcão?",
    answer: "Sim. A equipe registra a reserva no painel, e o horário ocupado sai da lista de vagas que os clientes veem pelo link.",
  },
  {
    question: "Posso ter uma agenda para cada barbeiro?",
    answer: "Você pode cadastrar os profissionais e associar os serviços que cada um atende. No painel, a agenda mostra os horários por profissional.",
  },
  {
    question: "Como o sistema calcula a comissão?",
    answer: "A comissão considera os atendimentos concluídos e pagos no período. Você define a porcentagem de cada profissional e, quando houver, também cadastra o valor fixo.",
  },
];

function ProductLogo() {
  return (
    <Link to="/" className="product-logo">
      <img src="/assets/galhiardo-tech-barber.png" alt="" width="691" height="766" />
      <span>Galhiardo Tech Barber</span>
    </Link>
  );
}

export function ProductPage() {
  return (
    <div className="product-site">
      <a className="skip-link" href="#plataforma">Pular para o conteúdo</a>
      <header className="page-container product-header" id="topo" tabIndex={-1}>
        <ProductLogo />
        <nav aria-label="Navegação da plataforma">
          <a href="#recursos">O que o sistema faz</a>
          <a href="#duvidas">Dúvidas</a>
          <a href="#como-funciona">Ver demonstração</a>
          <a className="product-contact-link" href="#contato">Contato</a>
        </nav>
      </header>
      <main id="plataforma">
        <section className="product-hero" aria-labelledby="product-title">
          <div className="page-container product-hero-grid">
            <div className="product-intro">
              <p className="product-eyebrow">Sistema de agendamento para barbearias</p>
              <h1 id="product-title">Seu cliente marca o corte pelo seu link.</h1>
              <p className="product-lead">
                Coloque o link na bio ou mande pelo WhatsApp. O cliente vê os
                preços, escolhe o barbeiro e reserva um horário livre. A
                reserva vai direto para a agenda da equipe.
              </p>
              <div className="product-actions">
                <a className="button button--primary" href="#como-funciona">Testar agendamento</a>
                <a className="button button--secondary" href="#recursos">O que o sistema faz</a>
              </div>
            </div>
            <img
              className="product-photo product-photo--hero"
              src="/assets/corte-barbearia.jpg"
              alt="Barbeiro usando uma máquina de acabamento em um cliente na cadeira"
              width="1320"
              height="880"
              fetchPriority="high"
            />
          </div>
        </section>
        <section className="product-band product-band--subtle" id="recursos" aria-labelledby="product-features-title">
          <div className="page-container product-split">
            <div className="product-section-heading">
              <h2 id="product-features-title">Um link com os serviços da sua barbearia</h2>
              <p>
                Cadastre corte, barba e os serviços que você oferece. O cliente
                consulta preços e duração antes de escolher. Ele também pode
                ver a disponibilidade de cada barbeiro pelo mesmo link.
              </p>
              <p>
                Mudou o preço do combo ou o tempo de atendimento? Você atualiza
                o serviço no painel e o cliente vê a informação nova ao marcar.
              </p>
            </div>
            <img
              className="product-photo product-photo--barba"
              src="/assets/barba-barbearia.jpg"
              alt="Barbeiro fazendo o contorno da barba de um cliente com uma navalha"
              width="960"
              height="640"
              loading="lazy"
              decoding="async"
            />
          </div>
        </section>
        <section className="page-container product-split product-agenda-section" aria-labelledby="product-agenda-title">
          <div className="product-section-heading">
            <h2 id="product-agenda-title">Veja onde cabe o próximo corte</h2>
            <p>
              Consulte as vagas por dia e por profissional. Se alguém ligar ou
              chegar ao balcão, registre a reserva na mesma agenda usada por
              quem marca pelo site.
            </p>
            <p>
              O horário reservado sai das vagas online. Você também pode
              configurar o expediente e o intervalo da equipe.
            </p>
          </div>
          <div className="product-sample">
            <div className="product-sample-heading">
              <Icon name="calendar-days" />
              <h3>Exemplo de agenda do André</h3>
            </div>
            <ul className="product-agenda-example">
              {exampleDay.map(({ time, client, service, origin }) => (
                <li key={time} className="product-booking-row">
                  <time dateTime={time}>{time}</time>
                  <div>
                    <strong>{client}</strong>
                    {service && <span>{service}</span>}
                  </div>
                  {origin && <span>{origin}</span>}
                </li>
              ))}
            </ul>
          </div>
        </section>
        <section className="product-band product-band--subtle" aria-labelledby="product-cash-title">
          <div className="page-container product-split">
            <div className="product-section-heading">
              <h2 id="product-cash-title">Quanto entrou e quanto vai para a equipe</h2>
              <p>
                Marque os atendimentos concluídos como pagos. No fechamento,
                consulte o faturamento do período, a comissão de cada
                profissional e o valor fixo que você cadastrou.
              </p>
              <p>
                O painel mostra quanto sobra após pagar a equipe, antes das
                demais despesas da barbearia.
              </p>
            </div>
            <div className="product-sample">
              <h3>Exemplo de fechamento do mês</h3>
              <dl className="product-cash-example">
                <div><dt>Faturamento</dt><dd>{formatPrice(12500)}</dd></div>
                <div><dt>Comissões</dt><dd>{formatPrice(4500)}</dd></div>
                <div><dt>Valores fixos</dt><dd>{formatPrice(1600)}</dd></div>
                <div><dt>Saldo após equipe</dt><dd>{formatPrice(12500 - 4500 - 1600)}</dd></div>
              </dl>
            </div>
          </div>
        </section>
        <BookingJourney />
        <section className="product-band product-band--subtle" id="duvidas" aria-labelledby="product-faq-title">
          <div className="page-container product-split product-faq">
            <div className="product-section-heading">
              <h2 id="product-faq-title">Dúvidas frequentes</h2>
            </div>
            <div className="product-questions">
              {questions.map(({ question, answer }) => (
                <details key={question}>
                  <summary>{question}</summary>
                  <p>{answer}</p>
                </details>
              ))}
            </div>
          </div>
        </section>
        <section className="product-close" id="contato" aria-labelledby="product-contact-title">
          <div className="page-container product-split">
            <div className="product-section-heading">
              <h2 id="product-contact-title">Fale comigo sobre sua barbearia</h2>
              <p>
                Me conte como você organiza os horários hoje. Posso mostrar
                como o agendamento e o painel funcionam na rotina da sua equipe.
              </p>
            </div>
            <div className="product-contact-actions">
              <a className="button button--secondary product-whatsapp" href={whatsappUrl}>
                <img src="/assets/whatsapp-logo.svg" width="22" height="22" alt="" />
                Chamar no WhatsApp
              </a>
              <a className="product-contact-email" href={`mailto:${salesEmail}`}>
                {salesEmail}
              </a>
            </div>
          </div>
        </section>
      </main>
      <footer className="product-footer">
        <div className="page-container product-footer-inner">
          <div className="product-footer-brand">
            <img src="/assets/galhiardo-tech-barber.png" alt="" width="50" height="56" />
            <div>
              <strong>Galhiardo Tech Barber</strong>
              <p>Agenda e gestão para barbearias</p>
            </div>
          </div>
          <nav aria-label="Navegação do rodapé">
            <a href="#recursos">Recursos</a>
            <a href="#duvidas">Dúvidas</a>
            <a href="#contato">Contato</a>
          </nav>
          <a className="product-back-top" href="#topo">
            Voltar ao topo <span aria-hidden="true">↑</span>
          </a>
        </div>
      </footer>
    </div>
  );
}
