"""Exercita o build conectado no Chrome sem abrir uma porta ou chamar serviços externos."""

from pathlib import Path
from urllib.parse import urlsplit

from playwright.sync_api import expect, sync_playwright

DIST = Path(__file__).resolve().parents[1] / "dist"
LOJA = "https://loja.test"
API = "/api/lojas/loja.test"
CATALOGO = {
    "nome": "Barbearia",
    "fuso": "America/Sao_Paulo",
    "servicos": [
        {"id": "s", "nome": "Corte", "preco_centavos": 4500, "duracao_minutos": 30}
    ],
    "profissionais": [{"id": "p", "nome": "Rafa", "servicos": ["s"]}],
}


def testar_reserva(page):
    pedidos = []
    consultas = []

    def responder(route):
        chave = urlsplit(route.request.url)
        caminho = chave.path
        if chave.hostname != "loja.test":
            return route.abort()
        if caminho.startswith("/assets/"):
            return route.fulfill(path=DIST / "assets" / Path(caminho).name)
        if caminho == API + "/auth/sessao":
            return route.fulfill(json={"cliente": True, "equipe": False})
        if caminho == API + "/catalogo":
            return route.fulfill(json=CATALOGO)
        if caminho == API + "/horarios":
            consultas.append(chave.query)
            hora = "12" if not pedidos else "13"
            return route.fulfill(json=[f"2099-05-11T{hora}:00:00Z"])
        if caminho == API + "/clientes/me/agendamentos" and route.request.method == "POST":
            pedidos.append(route.request.post_data_json)
            # A primeira vaga foi ocupada entre a consulta e a confirmação.
            if len(pedidos) == 1:
                return route.fulfill(status=409, json={"erro": "Horário ocupado."})
            return route.fulfill(status=201, json={"id": "reserva"})
        if caminho == API + "/clientes/me/agendamentos/reserva":
            return route.fulfill(json={
                "id": "reserva", "cliente": "Ana", "profissional": "Rafa", "status": "confirmado",
                "total_centavos": 4500, "inicio": pedidos[-1]["inicio"], "fim": "2099-05-11T13:30:00Z",
                "servicos": CATALOGO["servicos"],
            })
        if caminho.startswith("/api/"):
            return route.fulfill(status=404, json={"erro": "Rota inesperada"})
        return route.fulfill(path=DIST / "index.html")

    page.route("**/*", responder)
    page.goto(LOJA + "/estacao11/agendar?data=2099-05-11", wait_until="networkidle")
    page.locator(".service-options .choice-card").click()
    continuar = page.get_by_role("button", name="Continuar", exact=True)
    continuar.click()
    continuar.click()
    for tentativa, horario in enumerate(["09:00", "10:00"]):
        page.get_by_role("button", name=horario, exact=True).click()
        continuar.click()
        confirmar = page.get_by_role("button", name="Confirmar agendamento", exact=True)
        expect(confirmar).to_be_enabled()
        assert len(pedidos) == tentativa, "Continuar enviou uma reserva sem confirmação"
        confirmar.click()
    expect(page).to_have_url(LOJA + "/estacao11/meus-agendamentos/reserva")
    expect(page.get_by_text("Adicionar ao Google Agenda")).to_be_visible()
    assert len(pedidos) == 2
    assert len(consultas) == 2
    assert pedidos[1]["inicio"] == "2099-05-11T13:00:00Z"
    assert pedidos[1]["profissionalId"] == "p"
    assert pedidos[1]["servicoIds"] == ["s"]


if __name__ == "__main__":
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(channel="chrome", headless=True)
        try:
            testar_reserva(browser.new_page())
            print("Revisão, conflito e nova escolha de horário passaram.")
        finally:
            browser.close()
