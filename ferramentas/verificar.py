"""
Testes de funcionamento e capturas de tela no Edge headless, controlado pelo protocolo de depuração (CDP).
Sem dependências externas (cliente WebSocket mínimo embutido, como no portal "O que é estratégia?").

Uso (na raiz do repositório):
    python ferramentas/verificar.py                 # só os testes
    python ferramentas/verificar.py capturas        # testes + capturas em ./capturas (1366px e 520px)
    python ferramentas/verificar.py so-capturas     # só as capturas
"""
import base64
import json
import os
import pathlib
import random
import shutil
import socket
import struct
import subprocess
import sys
import tempfile
import time
import urllib.request

RAIZ = pathlib.Path(__file__).resolve().parent.parent
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
PORTA_SITE, PORTA_CDP = 8775, 9343
CAP = "/capitulos/cap-01.html"
CAP2 = "/capitulos/cap-02.html"
CAP3 = "/capitulos/cap-03.html"
CAP4 = "/capitulos/cap-04.html"
CAP5 = "/capitulos/cap-05.html"
TIPOS = {".html": "text/html; charset=utf-8", ".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8",
         ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".jpg": "image/jpeg", ".ico": "image/x-icon"}

# (nome, página, alvo (id), largura, altura)
CAPTURAS = [
    ("home", "/index.html", "", 1366, 1400),
    ("home-capitulos", "/index.html", "capitulos", 1366, 1300),
    ("c1-indice", CAP, "", 1366, 1500),
    ("c1-mapa", CAP, "m-mapa", 1366, 1200),
    ("c1-logica-diagrama", CAP, "l-cinco", 1366, 1300),
    ("c1-logica-classif", CAP, "l-estrutural", 1366, 1400),
    ("c1-entrada-barreira", CAP, "b-escala", 1366, 1500),
    ("c1-entrada-dissuasor", CAP, "e-retaliacao", 1366, 1600),
    ("c1-entrada-tabela", CAP, "e-escala-exp", 1366, 1400),
    ("c1-rivalidade-calc", CAP, "rv-fixos", 1366, 1700),
    ("c1-rivalidade-matriz", CAP, "r-matriz", 1366, 1300),
    ("c1-substitutos", CAP, "s-teto", 1366, 1400),
    ("c1-compradores", CAP, "c-condicoes", 1366, 1500),
    ("c1-governo", CAP, "g-exemplos", 1366, 1200),
    ("c1-estrategia", CAP, "x-tres", 1366, 1400),
    ("c1-atualizacoes", CAP, "a-2008", 1366, 1500),
    ("c1-casos", CAP, "m-casos", 1366, 1600),
    ("c1-manual", CAP, "m-manual", 1366, 1700),
    ("c1-consulta", CAP, "m-consulta", 1366, 1400),
    ("m-home", "/index.html", "", 520, 2200),
    ("m-c1-indice", CAP, "", 520, 2400),
    ("m-c1-diagrama", CAP, "l-cinco", 520, 1700),
    ("m-c1-calc", CAP, "rv-fixos", 520, 2000),
    ("m-c1-matriz", CAP, "r-matriz", 520, 1500),
    ("m-c1-manual", CAP, "m-manual", 520, 2400),
    ("c2-indice", CAP2, "", 1366, 1500),
    ("c2-figura", CAP2, "t-figura", 1366, 1300),
    ("c2-custo-piso", CAP2, "c-forcas", 1366, 1900),
    ("c2-enfoque", CAP2, "e-exemplos", 1366, 1300),
    ("c2-meio-curva", CAP2, "mt-curva", 1366, 1400),
    ("c2-riscos-premio", CAP2, "rs-dif", 1366, 1700),
    ("c2-atualizacoes", CAP2, "a-debate", 1366, 1400),
    ("c2-casos", CAP2, "m-casos", 1366, 1600),
    ("c2-manual", CAP2, "m-manual", 1366, 1700),
    ("m-c2-indice", CAP2, "", 520, 2400),
    ("m-c2-curva", CAP2, "mt-curva", 520, 1600),
    ("m-c2-manual", CAP2, "m-manual", 520, 2400),
    ("c3-indice", CAP3, "", 1366, 1500),
    ("c3-figura", CAP3, "co-figura", 1366, 1300),
    ("c3-quem", CAP3, "qu-existentes", 1366, 1500),
    ("c3-portfolio", CAP3, "me-portfolio", 1366, 1300),
    ("c3-hipoteses", CAP3, "hi-convencional", 1366, 1300),
    ("c3-crescimento", CAP3, "ca-crescimento", 1366, 1900),
    ("c3-figura33", CAP3, "pr-figura", 1366, 1400),
    ("c3-retaliacao", CAP3, "cb-paralisado", 1366, 2000),
    ("c3-inteligencia", CAP3, "in-sistema", 1366, 1300),
    ("c3-atualizacoes", CAP3, "at-outros", 1366, 1400),
    ("c3-casos", CAP3, "m-casos", 1366, 1600),
    ("c3-manual", CAP3, "m-manual", 1366, 1700),
    ("m-c3-indice", CAP3, "", 520, 2400),
    ("m-c3-figura", CAP3, "co-figura", 520, 1700),
    ("m-c3-crescimento", CAP3, "ca-crescimento", 520, 2600),
    ("m-c3-retaliacao", CAP3, "cb-paralisado", 520, 2600),
    ("m-c3-manual", CAP3, "m-manual", 520, 2400),
    ("c4-indice", CAP4, "", 1366, 1500),
    ("c4-formas", CAP4, "si-formas", 1366, 1400),
    ("c4-funcoes", CAP4, "an-funcoes", 1366, 1300),
    ("c4-credibilidade", CAP4, "bl-simulador", 1366, 2000),
    ("c4-acoes", CAP4, "ac-implem", 1366, 1300),
    ("c4-cruzado", CAP4, "cz-simulador", 1366, 2100),
    ("c4-historia", CAP4, "hs-historia", 1366, 1500),
    ("c4-atualizacoes", CAP4, "at4-lei", 1366, 1400),
    ("c4-casos", CAP4, "m-casos", 1366, 1600),
    ("c4-manual", CAP4, "m-manual", 1366, 1700),
    ("m-c4-indice", CAP4, "", 520, 2400),
    ("m-c4-credibilidade", CAP4, "bl-simulador", 520, 2600),
    ("m-c4-cruzado", CAP4, "cz-simulador", 520, 2800),
    ("m-c4-manual", CAP4, "m-manual", 520, 2400),
    ("c5-indice", CAP5, "", 1366, 1500),
    ("c5-dilema", CAP5, "di-simulador", 1366, 2200),
    ("c5-instabilidade", CAP5, "in-estrutura", 1366, 1400),
    ("c5-cooperativos", CAP5, "co-tres", 1366, 1500),
    ("c5-defasagem", CAP5, "am-simulador", 1366, 2000),
    ("c5-base", CAP5, "de-simulador", 1366, 2200),
    ("c5-compromisso", CAP5, "cp-blocos", 1366, 1400),
    ("c5-focais", CAP5, "fo-focais", 1366, 1500),
    ("c5-atualizacoes", CAP5, "at5-lei", 1366, 1400),
    ("c5-casos", CAP5, "m-casos", 1366, 1600),
    ("c5-manual", CAP5, "m-manual", 1366, 1700),
    ("m-c5-indice", CAP5, "", 520, 2400),
    ("m-c5-dilema", CAP5, "di-simulador", 520, 2800),
    ("m-c5-defasagem", CAP5, "am-simulador", 520, 2600),
    ("m-c5-base", CAP5, "de-simulador", 520, 2800),
    ("m-c5-manual", CAP5, "m-manual", 520, 2400),
]


def encerrar(proc):
    subprocess.run(["taskkill", "/PID", str(proc.pid), "/T", "/F"], capture_output=True)


class WS:
    def __init__(self, url):
        host, resto = url[len("ws://"):].split("/", 1)
        h, p = host.split(":")
        self.s = socket.create_connection((h, int(p)))
        self.s.settimeout(60)
        chave = base64.b64encode(os.urandom(16)).decode()
        self.s.sendall((f"GET /{resto} HTTP/1.1\r\nHost: {host}\r\nUpgrade: websocket\r\nConnection: Upgrade\r\n"
                        f"Sec-WebSocket-Key: {chave}\r\nSec-WebSocket-Version: 13\r\n\r\n").encode())
        resp = b""
        while b"\r\n\r\n" not in resp:
            resp += self.s.recv(4096)
        self.buf = resp.split(b"\r\n\r\n", 1)[1]
        self.n = 0
        self.n_fetch = 10 ** 9  # ids próprios das respostas do Fetch, para não confundir com os comandos
        self.servido = None
        self.excecoes = []

    def _ler(self, n):
        while len(self.buf) < n:
            self.buf += self.s.recv(1 << 20)
        out, self.buf = self.buf[:n], self.buf[n:]
        return out

    def enviar(self, obj):
        dados = json.dumps(obj).encode()
        cab = bytearray([0x81])
        n = len(dados)
        if n < 126:
            cab.append(0x80 | n)
        elif n < 65536:
            cab += bytes([0x80 | 126]) + struct.pack(">H", n)
        else:
            cab += bytes([0x80 | 127]) + struct.pack(">Q", n)
        mask = os.urandom(4)
        self.s.sendall(bytes(cab) + mask + bytes(b ^ mask[i % 4] for i, b in enumerate(dados)))

    def receber(self):
        partes = b""
        while True:
            b1, b2 = self._ler(2)
            n = b2 & 0x7F
            if n == 126:
                n = struct.unpack(">H", self._ler(2))[0]
            elif n == 127:
                n = struct.unpack(">Q", self._ler(8))[0]
            partes += self._ler(n)
            if b1 & 0x80:
                m = json.loads(partes)
                if m.get("method") == "Fetch.requestPaused":
                    self._servir(m["params"])
                    partes = b""
                    continue
                return m

    def _servir(self, p):
        """Entrega ao Edge, pelo CDP, um arquivo da cópia servida. O http.server às vezes parava de enviar um HTML
        num múltiplo de 64 KB e a página ficava presa em "loading"; assim o socket do servidor fica fora do caminho."""
        self.n_fetch += 1
        caminho = p["request"]["url"].split("://", 1)[1].split("/", 1)[1].split("?")[0].split("#")[0]
        arq = (self.servido / urllib.request.url2pathname(caminho or "index.html"))
        if arq.is_dir():
            arq = arq / "index.html"
        params = {"requestId": p["requestId"]}
        if arq.is_file():
            tipo = TIPOS.get(arq.suffix.lower(), "application/octet-stream")
            params.update(responseCode=200, body=base64.b64encode(arq.read_bytes()).decode(),
                          responseHeaders=[{"name": "Content-Type", "value": tipo}, {"name": "Cache-Control", "value": "no-store"}])
        else:
            params.update(responseCode=404, body="", responseHeaders=[{"name": "Content-Type", "value": "text/plain"}])
        self.enviar({"id": self.n_fetch, "method": "Fetch.fulfillRequest", "params": params})

    def cmd(self, metodo, **params):
        self.n += 1
        self.enviar({"id": self.n, "method": metodo, "params": params})
        while True:
            m = self.receber()
            if m.get("method") == "Runtime.exceptionThrown":
                d = m["params"]["exceptionDetails"]
                self.excecoes.append((d.get("exception", {}).get("description") or d.get("text", ""))[:300])
            if m.get("id") == self.n:
                if "error" in m:
                    raise RuntimeError(m["error"])
                return m.get("result", {})

    def captura(self, w, h):
        """Page.captureScreenshot com "cutucão": no Windows, o headless às vezes deixa de gerar quadros e a
        captura fica minutos sem resposta. Se demorar, reaplica o tamanho da tela (força um quadro novo)."""
        self.n += 1
        alvo = self.n
        self.enviar({"id": alvo, "method": "Page.captureScreenshot", "params": {"format": "png"}})
        self.s.settimeout(3)
        try:
            for tentativa in range(40):
                try:
                    while True:
                        m = self.receber()
                        if m.get("id") == alvo:
                            if "error" in m:
                                raise RuntimeError(m["error"])
                            return m["result"]["data"]
                except (socket.timeout, TimeoutError):
                    self.n += 1
                    self.enviar({"id": self.n, "method": "Emulation.setDeviceMetricsOverride",
                                 "params": {"width": w, "height": h + (tentativa % 2), "deviceScaleFactor": 1, "mobile": w < 700}})
            raise RuntimeError("captura sem resposta")
        finally:
            self.s.settimeout(60)

    def js(self, expr):
        r = self.cmd("Runtime.evaluate", expression=expr, returnByValue=True, awaitPromise=True)
        if "exceptionDetails" in r:
            return "ERRO JS: " + json.dumps(r["exceptionDetails"].get("exception", {}).get("description", ""))[:300]
        return r.get("result", {}).get("value")


def abrir(ws, base, pagina, w=1366, h=1200, limpar=False, tentativa=1):
    ws.cmd("Emulation.setDeviceMetricsOverride", width=w, height=h, deviceScaleFactor=1, mobile=w < 700)
    marca = str(random.randint(1, 10 ** 9))
    ws.cmd("Page.navigate", url=base + pagina.replace("#", "?x=" + marca + "#") if "#" in pagina else base + pagina + "?x=" + marca)
    # Pronta = o guia terminou de montar a página (atributo data-ec-pronto) (não espera o "load" completo: as fontes vêm do Google Fonts
    # e, com a rede lenta, o load pode demorar ou não chegar). As fontes ganham até 5 s extras.
    for k in range(160):
        try:
            v = ws.js("JSON.stringify([location.search.indexOf('" + marca + "')>=0, document.readyState, document.fonts.status, document.documentElement.hasAttribute('data-ec-pronto')])")
            v = json.loads(v) if isinstance(v, str) and v.startswith("[") else [False]
        except RuntimeError:
            v = [False]
        if v[0] and v[1] in ("interactive", "complete") and v[3]:
            for _ in range(20):
                if ws.js("document.fonts.status") == "loaded":
                    break
                time.sleep(0.25)
            break
        time.sleep(0.25)
    else:
        # raro: a página fica presa em "loading" (rede ou OneDrive lentos); tenta de novo uma vez
        print("  aviso: página não ficou pronta em 40 s:", pagina, v, "(tentativa %d)" % tentativa)
        try:
            print("    recursos:", ws.js("JSON.stringify(performance.getEntriesByType('resource').map(function(e){return e.name.split('/').pop().slice(0,40)+' '+Math.round(e.duration)+'ms'}))"),
                  "| html:", ws.js("document.documentElement.outerHTML.length"))
        except RuntimeError:
            pass
        if tentativa < 2:
            return abrir(ws, base, pagina, w, h, limpar, tentativa + 1)
    if limpar:
        ws.js("localStorage.clear()")
        return abrir(ws, base, pagina, w, h)
    time.sleep(0.5)


TESTES = []


def teste(nome):
    def dec(f):
        TESTES.append((nome, f))
        return f
    return dec


@teste("índice e navegação lateral com 14 módulos")
def t_indice(ws, base):
    abrir(ws, base, CAP, limpar=True)
    return ws.js("document.querySelectorAll('#indice-cards li').length===14 && document.querySelectorAll('.nav-mod').length===14 && !document.getElementById('indice').hidden")


@teste("abrir módulo pelo endereço mostra só ele")
def t_hash(ws, base):
    ws.js("location.hash='m-rivalidade'")
    time.sleep(0.4)
    return ws.js("(function(){var v=[].filter.call(document.querySelectorAll('section.modulo'),function(s){return !s.hidden});return v.length===1&&v[0].id==='m-rivalidade'&&document.getElementById('indice').hidden})()")


@teste("âncora interna abre o módulo certo e o acordeão")
def t_ancora(ws, base):
    ws.js("location.hash='b-capital'")
    time.sleep(0.5)
    return ws.js("!document.getElementById('m-entrada').hidden && document.getElementById('b-capital').open")


@teste("questão: resposta errada marca errada e mostra a certa; salva")
def t_quiz(ws, base):
    ws.js("location.hash='m-logica'")
    time.sleep(0.3)
    ws.js("document.querySelector('[data-id=\"q2-1\"] .q-ops li:nth-child(1) button').click()")
    return ws.js("(function(){var q=document.querySelector('[data-id=\"q2-1\"]'),l=q.querySelectorAll('.q-ops li');"
                 "var st=JSON.parse(localStorage.getItem('ec_v1::cap01'));"
                 "return l[0].classList.contains('errada')&&l[1].classList.contains('certa')&&st.quiz['q2-1']===0})()")


@teste("classificador registra e comenta")
def t_classif(ws, base):
    ws.js("document.querySelector('[data-id=\"c2-estrutura\"] .cl-item .cl-bts button[data-cat=\"Conjuntural\"]').click()")
    return ws.js("(function(){var it=document.querySelector('[data-id=\"c2-estrutura\"] .cl-item');"
                 "return it.classList.contains('resp')&&it.querySelector('button.ok')!==null&&/classificou 1 de 8/.test(document.querySelector('[data-id=\"c2-estrutura\"] .cl-placar').textContent)})()")


@teste("diagrama das forças abre o painel")
def t_forcas(ws, base):
    ws.js("document.querySelector('#m-logica .fz[data-f=\"com\"]').click()")
    return ws.js("/compradores/i.test(document.querySelector('#m-logica .forcas-painel').textContent)")


@teste("mapa de aprendizagem salva e resume")
def t_mapa(ws, base):
    ws.js("location.hash='m-mapa'")
    time.sleep(0.3)
    ws.js("document.querySelector('.mapa-item[data-i=\"1\"] .pilula[data-v=\"parcial\"]').click()")
    return ws.js("JSON.parse(localStorage.getItem('ec_v1::cap01')).mapa['1']==='parcial' && /Parcialmente: 1/.test(document.getElementById('mapa-resumo').textContent)")


@teste("anotação do módulo e reflexão ficam salvas")
def t_notas(ws, base):
    ws.js("(function(){var t=document.querySelector('[data-nota-mod=\"m-mapa\"]');t.value='minha nota';t.dispatchEvent(new Event('input'));"
          "location.hash='m-logica';var r=document.querySelector('[data-refl=\"r2-hipotese\"]');r.value='hipótese';r.dispatchEvent(new Event('input'));})()")
    time.sleep(0.8)
    return ws.js("(function(){var s=JSON.parse(localStorage.getItem('ec_v1::cap01'));return s.notas['m-mapa']==='minha nota'&&s.refl['r2-hipotese']==='hipótese'})()")


@teste("marcar módulo como concluído atualiza o progresso")
def t_concluir(ws, base):
    ws.js("document.querySelector('[data-concluir=\"m-logica\"]').click()")
    return ws.js("document.querySelector('.nav-mod[data-mod=\"m-logica\"]').classList.contains('feito') && /1 de 14/.test(document.querySelector('[data-prog-txt]').textContent)")


@teste("estado persiste após recarregar")
def t_persiste(ws, base):
    abrir(ws, base, CAP)
    ws.js("location.hash='m-logica'")
    time.sleep(0.4)
    return ws.js("document.querySelector('[data-id=\"q2-1\"] .q-ops li').classList.contains('errada') && document.querySelector('[data-refl=\"r2-hipotese\"]').value==='hipótese' && document.querySelector('[data-nota-mod=\"m-mapa\"]').value==='minha nota'")


@teste("calculadora de custo fixo: A precisa de mais ocupação com menor fatia de fixo")
def t_custofixo(ws, base):
    ws.js("location.hash='rv-fixos'")
    time.sleep(0.4)
    return ws.js("(function(){var w=document.querySelector('[data-widget=\"custofixo\"]');var t=w.querySelector('[data-out=\"vered\"]').textContent;"
                 "return /empresa A/i.test(t)&&/MENOR/.test(t)&&w.querySelector('[data-out=\"eq_a\"]').textContent.indexOf('60')===0})()")


@teste("matriz de barreiras abre o quadrante")
def t_matriz(ws, base):
    ws.js("document.querySelector('.mx-cel[data-q=\"ba\"]').click()")
    return ws.js("/pior caso/i.test(document.querySelector('.matriz-painel').textContent)")


@teste("simuladores do etanol e do preço dissuasivo respondem")
def t_widgets(ws, base):
    ws.js("location.hash='m-substitutos'")
    time.sleep(0.3)
    a = ws.js("(function(){var w=document.querySelector('[data-widget=\"etanol\"]'),e=w.querySelector('[name=\"eta\"]');e.value='5.5';e.dispatchEvent(new Event('input'));return /migrar/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    ws.js("location.hash='m-entrada'")
    time.sleep(0.3)
    b = ws.js("(function(){var w=document.querySelector('[data-widget=\"dissuasor\"]'),p=w.querySelector('[name=\"preco\"]');p.value='120';p.dispatchEvent(new Event('input'));return /abaixo/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    return a and b


@teste("filtro de casos por porte")
def t_filtro(ws, base):
    ws.js("location.hash='m-casos'")
    time.sleep(0.3)
    ws.js("document.querySelector('.filtro[data-f=\"pequena\"]').click()")
    n = ws.js("[].filter.call(document.querySelectorAll('#lista-casos .caso'),function(c){return !c.hidden}).length")
    ws.js("document.querySelector('.filtro[data-f=\"grande\"]').click()")
    g = ws.js("[].filter.call(document.querySelectorAll('#lista-casos .caso'),function(c){return !c.hidden}).length")
    return n == 2 and g == 2


@teste("glossário filtra pela busca")
def t_glossario(ws, base):
    ws.js("location.hash='m-consulta'")
    time.sleep(0.3)
    ws.js("var b=document.getElementById('busca-glossario');b.value='afunilada';b.dispatchEvent(new Event('input'))")
    return ws.js("[].filter.call(document.querySelectorAll('.glossario > div'),function(d){return !d.hidden}).length===1")


@teste("diagnóstico: exemplo carrega, leitura sugerida e relatório")
def t_diag(ws, base):
    ws.js("location.hash='m-manual'")
    time.sleep(0.4)
    ws.js("document.querySelector('[data-diag=\"exemplo\"]').click()")
    time.sleep(0.3)
    ok1 = ws.js("document.querySelectorAll('#diag-sel option').length===2 && /Padaria/.test(document.querySelector('#diag-sel').selectedOptions[0].textContent)")
    ok2 = ws.js("DIAG.leitura('riv').nivel==='alta' && DIAG.leitura('ent').nivel==='alta'")
    ws.js("document.querySelector('.diag-passos button[data-ir=\"11\"]').click()")
    time.sleep(0.3)
    ok3 = ws.js("(function(){var r=document.querySelector('.relatorio');return !!r&&/Forças que governam/.test(r.textContent)&&/Ameaça de entrada/.test(r.textContent)&&/Rivalidade entre os concorrentes/.test(r.textContent)&&/Padaria Bom Grão/.test(r.textContent)})()")
    ok4 = ws.js("/## As cinco forças/.test(DIAG.relatorioTexto()) && /\\| --- \\|/.test(DIAG.relatorioTexto())")
    if ok1 is True and ok2 is True and ok3 is True and ok4 is True:
        return True
    return [ok1, ok2, ok3, ok4, ws.js("JSON.stringify([DIAG.leitura('riv'),DIAG.leitura('ent'),[].map.call(document.querySelectorAll('#diag-sel option'),function(o){return o.textContent})])")]


@teste("diagnóstico: marcar determinante, sugestão e escolha final")
def t_diag2(ws, base):
    ws.js("document.querySelector('[data-diag=\"novo\"]')")
    ws.js("window.prompt=function(){return 'Teste Ltda'}; document.querySelector('[data-diag=\"novo\"]').click()")
    time.sleep(0.3)
    ws.js("document.querySelector('.diag-passos button[data-ir=\"2\"]').click()")
    time.sleep(0.2)
    ws.js("document.querySelector('[data-det=\"ent\"][data-id=\"escala\"][data-s=\"-1\"]').click();"
          "document.querySelector('[data-det=\"ent\"][data-id=\"capital\"][data-s=\"-1\"]').click();"
          "document.querySelector('[data-esc=\"forcas.ent.final\"][data-v=\"baixa\"]').click();")
    time.sleep(0.2)
    return ws.js("(function(){var bd=JSON.parse(localStorage.getItem('ec_v1::diagnosticos'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0];"
                 "return bd.lista.length===3&&d.nome==='Teste Ltda'&&d.dados.forcas.ent.det.escala===-1&&d.dados.forcas.ent.final==='baixa'&&/Baixa/.test(document.querySelector('[data-sug]').textContent)})()")


@teste("texto digitado pelo usuário é escapado no relatório")
def t_escape(ws, base):
    ws.js("document.querySelector('.diag-passos button[data-ir=\"0\"]').click()")
    time.sleep(0.2)
    ws.js("var i=document.querySelector('[data-k=\"industria\"]');i.value='<img src=x onerror=window.__xss=1>';i.dispatchEvent(new Event('input',{bubbles:true}))")
    time.sleep(0.5)
    ws.js("document.querySelector('.diag-passos button[data-ir=\"11\"]').click()")
    time.sleep(0.3)
    return ws.js("!window.__xss && document.querySelector('.relatorio img')===null && /&lt;img|<img/.test(document.querySelector('.relatorio').innerHTML)")


@teste("página inicial mostra o progresso e os diagnósticos")
def t_hub(ws, base):
    abrir(ws, base, "/index.html")
    return ws.js("/1 de 14/.test(document.querySelector('[data-hub-txt]').textContent) && /3 diagnósticos/.test(document.querySelector('[data-hub-diag]').textContent)")


@teste("exportar gera cópia com as chaves do guia")
def t_export(ws, base):
    return ws.js("(function(){var cap=null;EC.baixar=function(n,c){cap=c};EC.exportarTudo();var o=JSON.parse(cap);return o.app==='estrategia-competitiva'&&!!o.dados.cap01&&!!o.dados.diagnosticos})()")


@teste("sem rolagem horizontal em 520px (índice, módulos com widgets e manual)")
def t_largura(ws, base):
    abrir(ws, base, CAP, 520, 1600)
    res = []
    for h in ["", "m-logica", "m-rivalidade", "m-entrada", "m-substitutos", "m-casos", "m-manual", "m-atualizacoes"]:
        ws.js("location.hash='" + h + "'")
        time.sleep(0.4)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    abrir(ws, base, "/index.html", 520, 1600)
    res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    return all(res)


# ---------------- Capítulo 2 ----------------
def ir(ws, h, t=0.4):
    ws.js("location.hash='" + h + "'")
    time.sleep(t)


@teste("cap. 2: índice e navegação lateral com 12 módulos")
def t2_indice(ws, base):
    abrir(ws, base, CAP2)
    return ws.js("document.querySelectorAll('#indice-cards li').length===12 && document.querySelectorAll('.nav-mod').length===12 && !!window.ESTR && !window.DIAG")


@teste("cap. 2: Figura 2-1 abre o quadrante do enfoque")
def t2_figura(ws, base):
    ir(ws, "m-tres")
    ws.js("document.querySelector('.mx-cel[data-q=\"enfcusto\"]').click()")
    return ws.js("/enfoque/i.test(document.querySelector('#m-tres .matriz-painel').textContent)")


@teste("cap. 2: questão e classificador funcionam e salvam em cap02")
def t2_quiz(ws, base):
    ir(ws, "m-diferenciacao")
    ws.js("document.querySelector('.quiz[data-id=\"q4-1\"] li[data-ok] button').click()")
    ws.js("document.querySelector('.classif[data-id=\"c4-forma\"] .cl-item button')&&document.querySelector('.classif[data-id=\"c4-forma\"] .cl-item button').click()")
    time.sleep(0.5)
    return ws.js("(function(){var e=JSON.parse(localStorage.getItem('ec_v1::cap02')||'{}');return !!e.quiz&&e.quiz['q4-1']!=null&&!!e.classif})()")


@teste("cap. 2: simulador do piso de preço (p. 36)")
def t2_piso(ws, base):
    ir(ws, "c-forcas")
    return ws.js("(function(){var w=document.querySelector('[data-widget=\"piso\"]'),p=w.querySelector('[name=\"press\"]');p.value='100';p.dispatchEvent(new Event('input'));"
                 "return w.querySelector('[data-out=\"preco\"]').textContent==='88,0'&&w.querySelector('[data-out=\"m_c1\"]').textContent==='R$ 18,0'&&w.querySelector('[data-out=\"m_c3\"]').textContent==='−R$ 12,0'})()")


@teste("cap. 2: simulador do prêmio de preço (p. 46)")
def t2_premio(ws, base):
    ir(ws, "rs-dif")
    a = ws.js("/compensa/.test(document.querySelector('[data-widget=\"premio\"] [data-out=\"vered\"]').textContent)")
    b = ws.js("(function(){var w=document.querySelector('[data-widget=\"premio\"]'),c=w.querySelector('[name=\"cd\"]'),r=w.querySelector('[name=\"pr\"]');c.value='60';r.value='10';c.dispatchEvent(new Event('input'));r.dispatchEvent(new Event('input'));"
              "return /não cobre/.test(w.querySelector('[data-out=\"vered\"]').textContent)&&w.querySelector('[data-out=\"precisa\"]').textContent==='45,5%'})()")
    return a and b


@teste("cap. 2: curva em U troca de indústria")
def t2_curva(ws, base):
    ir(ws, "mt-curva")
    ws.js("document.querySelector('#m-meio .fz-pol[data-f=\"motores\"]').click()")
    a = ws.js("(function(){var p=document.querySelector('#m-meio .forcas-painel');return !!p.querySelector('svg.curva-u')&&/Franklin/.test(p.textContent)})()")
    ws.js("document.querySelector('#m-meio .fz-pol[data-f=\"commodity\"]').click()")
    b = ws.js("/commodities/i.test(document.querySelector('#m-meio .forcas-painel').textContent)")
    return a and b


@teste("cap. 2: manual carrega o exemplo, sugere enfoque na diferenciação e gera relatório")
def t2_estr(ws, base):
    ir(ws, "m-manual")
    ws.js("document.querySelector('[data-acao=\"exemplo\"]').click()")
    time.sleep(0.3)
    ok1 = ws.js("(function(){var s=ESTR.sugestao();return !!s&&s.estr==='enf-dif'})()")
    ws.js("document.querySelector('#estrat button[data-ir=\"9\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var r=document.querySelector('#estrat .relatorio');return !!r&&/Padaria Bom Grão/.test(r.textContent)&&/Enfoque/.test(r.textContent)})()")
    ok3 = ws.js("/^#/.test(ESTR.relatorioTexto()) && /Padaria/.test(ESTR.relatorioTexto())")
    if ok1 is True and ok2 is True and ok3 is True:
        return True
    return [ok1, ok2, ok3, ws.js("JSON.stringify(ESTR.sugestao())")]


@teste("cap. 2: importa forças do diagnóstico do cap. 1 e escapa o texto")
def t2_importar(ws, base):
    ws.js("window.prompt=function(){return 'Importada'}; document.querySelector('[data-acao=\"novo\"]').click()")
    time.sleep(0.3)
    ws.js("document.querySelector('#estrat button[data-ir=\"0\"]').click()")
    time.sleep(0.3)
    ok1 = ws.js("(function(){var s=document.querySelector('#e-imp');if(!s)return 'sem select';var o=[].filter.call(s.options,function(o){return /Padaria/.test(o.textContent)})[0];s.value=o.value;"
                "document.querySelector('[data-acao=\"importar\"]').click();var bd=JSON.parse(localStorage.getItem('ec_v1::estrategias'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;"
                "return d.forcas.ent==='alta'&&d.forcas.riv==='alta'&&bd.lista.length===3})()")
    time.sleep(0.3)
    ws.js("(function(){var s=document.querySelector('#e-imp');var o=[].filter.call(s.options,function(o){return /Teste/.test(o.textContent)})[0];s.value=o.value;document.querySelector('[data-acao=\"importar\"]').click()})()")
    time.sleep(0.3)
    ws.js("document.querySelector('#estrat button[data-ir=\"9\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var r=document.querySelector('#estrat .relatorio');return !window.__xss&&r.querySelector('img')===null&&/Baixa|baixa/.test(r.textContent)})()")
    if ok1 is True and ok2 is True:
        return True
    return [ok1, ok2]


@teste("cap. 2: página inicial mostra o progresso do cap. 2 e as análises")
def t2_hub(ws, base):
    abrir(ws, base, CAP2)
    ir(ws, "m-mapa")
    ws.js("document.querySelector('[data-concluir=\"m-mapa\"]').click()")
    time.sleep(0.4)
    abrir(ws, base, "/index.html")
    return ws.js("/1 de 12/.test(document.querySelector('[data-hub-cap=\"cap02\"] [data-hub-txt]').textContent) && /3 análises de estratégia/.test(document.querySelector('[data-hub-estr]').textContent) && !!document.querySelector('a.cap.ativo[href=\"capitulos/cap-02.html\"]')")


@teste("simuladores: cenário comentado posiciona os controles e explica; dica aparece no termo")
def t2_cenarios(ws, base):
    abrir(ws, base, CAP2)
    ir(ws, "c-forcas")
    a = ws.js("(function(){var w=document.querySelector('[data-widget=\"piso\"]');var b=[].filter.call(w.querySelectorAll('.w-cen'),function(x){return /quase/.test(x.textContent)})[0];b.click();"
              "var t=w.querySelector('[data-out=\"cen\"]');return w.querySelector('[data-out=\"preco\"]').textContent==='74,0'&&!t.hidden&&/distância/.test(t.textContent)&&b.classList.contains('on')})()")
    b = ws.js("(function(){var w=document.querySelector('[data-widget=\"piso\"]'),p=w.querySelector('[name=\"press\"]');p.value='50';p.dispatchEvent(new Event('input'));"
              "return !w.querySelector('.w-cen.on')&&w.querySelector('[data-out=\"cen\"]').classList.contains('apagado')})()")
    c = ws.js("(function(){var d=document.querySelector('#m-custo .dica[data-dica]');d.dispatchEvent(new MouseEvent('mouseover',{bubbles:true}));var t=document.getElementById('ec-dica');return !!t&&t.style.display==='block'&&t.textContent.length>20})()")
    return (a is True and b is True and c is True) or [a, b, c]


@teste("cap. 2: sem rolagem horizontal em 520px")
def t2_largura(ws, base):
    abrir(ws, base, CAP2, 520, 1600)
    res = []
    for h in ["", "m-tres", "m-custo", "m-diferenciacao", "m-enfoque", "m-requisitos", "m-meio", "m-riscos", "m-atualizacoes", "m-casos", "m-manual", "m-consulta"]:
        ir(ws, h)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    return all(res) or res


# ---------------- Capítulo 3 ----------------
@teste("cap. 3: índice e navegação lateral com 13 módulos")
def t3_indice(ws, base):
    abrir(ws, base, CAP3)
    return ws.js("document.querySelectorAll('#indice-cards li').length===13 && document.querySelectorAll('.nav-mod').length===13 && !!window.CONC && !window.ESTR")


@teste("cap. 3: Figura 3-1 abre o perfil de resposta")
def t3_figura(ws, base):
    ir(ws, "co-figura")
    ws.js("document.querySelector('#m-componentes .fz[data-f=\"perfil\"]').click()")
    return ws.js("(function(){var p=document.querySelector('#m-componentes .forcas-painel');return /retaliação/.test(p.textContent)&&p.querySelectorAll('li').length===4})()")


@teste("cap. 3: questão e classificador funcionam e salvam em cap03")
def t3_quiz(ws, base):
    ir(ws, "m-metas")
    ws.js("document.querySelector('.quiz[data-id=\"q4-1\"] li[data-ok] button').click()")
    ws.js("document.querySelector('.classif[data-id=\"c4-reacao\"] .cl-item button').click()")
    time.sleep(0.5)
    return ws.js("(function(){var e=JSON.parse(localStorage.getItem('ec_v1::cap03')||'{}');return !!e.quiz&&e.quiz['q4-1']!=null&&!!e.classif&&!!e.classif['c4-reacao']})()")


@teste("cap. 3: simulador do crescimento sustentável (p. 66)")
def t3_crescimento(ws, base):
    ir(ws, "ca-crescimento")
    w = "document.querySelector('[data-widget=\"crescimento\"]')"
    a = ws.js("(function(){var w=" + w + ";return w.querySelector('[data-out=\"g\"]').textContent==='5,0%'&&w.querySelector('[data-out=\"roe\"]').textContent==='12,5%'"
              "&&w.querySelector('[data-out=\"fin\"]').textContent==='R$ 20,0 mi'&&w.querySelector('[data-out=\"prec\"]').textContent==='R$ 32,0 mi'&&/não consegue/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    b = ws.js("(function(){var w=" + w + ";[].filter.call(w.querySelectorAll('.w-cen'),function(x){return /Endivida/.test(x.textContent)})[0].click();"
              "return w.querySelector('[data-out=\"g\"]').textContent==='8,0%'&&/Empate/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    c = ws.js("(function(){var w=" + w + ";[].filter.call(w.querySelectorAll('.w-cen'),function(x){return /dividendos/.test(x.textContent)})[0].click();"
              "return w.querySelector('[data-out=\"g\"]').textContent==='10,0%'&&/consegue acompanhar/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    return (a is True and b is True and c is True) or [a, b, c]


@teste("cap. 3: simulador do custo de acompanhar um corte de preço (p. 70)")
def t3_retaliacao(ws, base):
    ir(ws, "cb-paralisado")
    w = "document.querySelector('[data-widget=\"retaliacao\"]')"
    def cen(rx):
        return "[].filter.call(" + w + ".querySelectorAll('.w-cen'),function(x){return " + rx + ".test(x.textContent)})[0].click();"
    a = ws.js("(function(){var w=" + w + ";return w.querySelector('[data-out=\"seg\"]').textContent==='R$ 6,0 mi'&&w.querySelector('[data-out=\"nao\"]').textContent==='R$ 1,8 mi'"
              "&&w.querySelector('[data-out=\"al\"]').textContent==='R$ 0,7 mi'&&/paralisado/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    b = ws.js("(function(){var w=" + w + ";" + cen("/fora do reduto/") + "return w.querySelector('[data-out=\"seg\"]').textContent==='R$ 1,5 mi'&&w.querySelector('[data-out=\"ar\"]').textContent==='−R$ 0,5 mi'&&/revida/.test(w.querySelector('[data-out=\"vered\"]').textContent)})()")
    c = ws.js("(function(){var w=" + w + ";" + cen("/mesmo tamanho/") + "return w.querySelector('[data-out=\"al\"]').textContent==='−R$ 1,8 mi'&&/não compensa/.test(w.querySelector('[data-out=\"vered2\"]').textContent)})()")
    d = ws.js("(function(){var w=" + w + ";" + cen("/grande demais/") + "return w.querySelector('[data-out=\"al\"]').textContent==='−R$ 0,2 mi'&&w.querySelector('[data-out=\"ab\"]').textContent==='R$ 1,0 mi'})()")
    return (a is True and b is True and c is True and d is True) or [a, b, c, d]


@teste("cap. 3: manual carrega o exemplo, ordena as jogadas e gera relatório")
def t3_manual(ws, base):
    ir(ws, "m-manual")
    ws.js("document.querySelector('#concorr [data-acao=\"exemplo\"]').click()")
    time.sleep(0.3)
    ok1 = ws.js("(function(){var r=CONC.ranking(),f=CONC.forca(),c=CONC.cegos();return r.length===4&&/Encomendas/.test(r[0].nome)&&Math.abs(r[0].nota-1)<1e-9&&r[3].nota===0&&Math.round(f.v*100)===68&&Math.round(c.v*100)===71})()")
    ws.js("document.querySelector('#concorr button[data-ir=\"7\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var k=document.querySelector('#concorr [data-ranking]');return !!k&&k.querySelectorAll('li').length===4&&/Encomendas/.test(k.querySelector('li').textContent)})()")
    ws.js("document.querySelector('#concorr button[data-ir=\"10\"]').click()")
    time.sleep(0.3)
    ok3 = ws.js("(function(){var r=document.querySelector('#concorr .relatorio');return !!r&&/Seção de padaria/.test(r.textContent)&&/Perfil de resposta/.test(r.textContent)&&/Figura 3-3/.test(r.textContent)})()")
    ok4 = ws.js("/^# Análise da concorrência/.test(CONC.relatorioTexto()) && /\\| Evento \\|/.test(CONC.relatorioTexto())")
    if ok1 is True and ok2 is True and ok3 is True and ok4 is True:
        return True
    return [ok1, ok2, ok3, ok4]


@teste("cap. 3: matriz defensiva aceita jogada nova, escapa o texto e remove")
def t3_matriz(ws, base):
    ws.js("document.querySelector('#concorr button[data-ir=\"7\"]').click()")
    time.sleep(0.3)
    ws.js("document.querySelector('#concorr [data-acao=\"add-jog\"]').click()")
    time.sleep(0.3)
    ws.js("(function(){var ins=document.querySelectorAll('#concorr .def-linha input');var i=ins[ins.length-1];i.value='<img src=x onerror=\"window.__xss3=1\">Entrega noturna';i.dispatchEvent(new Event('input',{bubbles:true}));"
          "var n=ins.length-1;['vul:a','prov:b','efi:b'].forEach(function(p){var q=p.split(':');document.querySelector('#concorr button[data-esc=\"def.linhas.'+n+'.'+q[0]+'\"][data-v=\"'+q[1]+'\"]').click()})})()")
    time.sleep(0.6)
    ok1 = ws.js("(function(){var r=CONC.ranking();return r.length===5&&r.filter(function(x){return /Entrega noturna/.test(x.nome)&&x.nota===1}).length===1})()")
    ws.js("document.querySelector('#concorr button[data-ir=\"10\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var r=document.querySelector('#concorr .relatorio');return !window.__xss3&&r.querySelector('img')===null&&/Entrega noturna/.test(r.textContent)})()")
    ws.js("document.querySelector('#concorr button[data-ir=\"7\"]').click()")
    time.sleep(0.3)
    ws.js("(function(){var d=document.querySelectorAll('#concorr [data-acao=\"del-linha\"]');d[d.length-1].click()})()")
    time.sleep(0.3)
    ok3 = ws.js("CONC.ranking().length===4 && document.querySelectorAll('#concorr .def-linha').length===7")
    if ok1 is True and ok2 is True and ok3 is True:
        return True
    return [ok1, ok2, ok3]


@teste("cap. 3: importa empresa e estratégia da análise do cap. 2")
def t3_importar(ws, base):
    ws.js("window.prompt=function(){return 'Rival importado'}; document.querySelector('#concorr [data-acao=\"novo\"]').click()")
    time.sleep(0.3)
    ok = ws.js("(function(){var s=document.querySelector('#k-imp');if(!s)return 'sem select';var o=[].filter.call(s.options,function(o){return /Padaria/.test(o.textContent)})[0];if(!o)return 'sem análise do cap. 2';s.value=o.value;"
               "document.querySelector('#concorr [data-acao=\"importar\"]').click();var bd=JSON.parse(localStorage.getItem('ec_v1::concorrentes'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;"
               "return !!d.origem&&d.origem===o.value&&/Padaria/.test(d.empresa)&&/Enfoque com diferenciação no segmento/.test(d.estrPropria)&&d.concorrente==='Rival importado'&&!!d.industria})()")
    return ok


@teste("impressão do relatório mostra só o relatório (caps. 2 e 3)")
def t3_imprimir(ws, base):
    ws.js("document.querySelector('#concorr button[data-ir=\"10\"]').click()")
    time.sleep(0.3)
    ws.cmd("Emulation.setEmulatedMedia", media="print")
    ws.js("document.body.classList.add('imprimir-relatorio')")
    expr = ("(function(r){var rel=document.querySelector(r+' .relatorio'),lead=document.querySelector('#m-manual .lead'),bar=document.querySelector(r+' .diag-barra'),cab=document.querySelector(r+' .dp-cab');"
            "return !!rel&&rel.offsetHeight>100&&lead.offsetHeight===0&&bar.offsetHeight===0&&cab.offsetHeight===0})")
    a = ws.js(expr + "('#concorr')")
    ws.js("document.body.classList.remove('imprimir-relatorio')")
    ws.cmd("Emulation.setEmulatedMedia", media="")
    abrir(ws, base, CAP2)
    ir(ws, "m-manual")
    ws.js("document.querySelector('#estrat button[data-ir=\"9\"]').click()")
    time.sleep(0.3)
    ws.cmd("Emulation.setEmulatedMedia", media="print")
    ws.js("document.body.classList.add('imprimir-relatorio')")
    b = ws.js(expr + "('#estrat')")
    ws.js("document.body.classList.remove('imprimir-relatorio')")
    ws.cmd("Emulation.setEmulatedMedia", media="")
    return (a is True and b is True) or [a, b]


@teste("cap. 3: página inicial mostra o progresso do cap. 3 e as análises")
def t3_hub(ws, base):
    abrir(ws, base, CAP3)
    ir(ws, "m-mapa")
    ws.js("document.querySelector('[data-concluir=\"m-mapa\"]').click()")
    time.sleep(0.4)
    abrir(ws, base, "/index.html")
    return ws.js("/1 de 13/.test(document.querySelector('[data-hub-cap=\"cap03\"] [data-hub-txt]').textContent) && /análises de concorrentes/.test(document.querySelector('[data-hub-conc]').textContent) && !!document.querySelector('a.cap.ativo[href=\"capitulos/cap-03.html\"]')")


@teste("cap. 3: sem rolagem horizontal em 520px")
def t3_largura(ws, base):
    abrir(ws, base, CAP3, 520, 1600)
    res = []
    for h in ["", "m-componentes", "m-quem", "m-metas", "m-hipoteses", "m-capacidades", "m-resposta", "m-campo", "m-inteligencia", "m-atualizacoes", "m-casos", "m-manual", "m-consulta"]:
        ir(ws, h)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    ws.js("document.querySelector('#concorr button[data-ir=\"7\"]').click()")
    time.sleep(0.3)
    res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    return all(res) or res


# ---------------- Capítulo 4 ----------------
@teste("cap. 4: índice e navegação lateral com 12 módulos")
def t4_indice(ws, base):
    abrir(ws, base, CAP4)
    return ws.js("document.querySelectorAll('#indice-cards li').length===12 && document.querySelectorAll('.nav-mod').length===12 && !!window.SIN && !window.CONC")


@teste("cap. 4: explorador das onze formas de sinal")
def t4_formas(ws, base):
    ir(ws, "si-formas")
    n = ws.js("document.querySelectorAll('#m-conceito .forcas-bloco .fz').length")
    ws.js("document.querySelector('#m-conceito .fz[data-f=\"sf-cruzado\"]').click()")
    ok = ws.js("/Contra-ataque cruzado/.test(document.querySelector('#m-conceito .forcas-painel').textContent)")
    return (n == 11 and ok is True) or [n, ok]


@teste("cap. 4: questão e classificador funcionam e salvam em cap04")
def t4_quiz(ws, base):
    ir(ws, "m-anuncios")
    ws.js("document.querySelector('.quiz[data-id=\"q3-1\"] li[data-ok] button').click()")
    ws.js("document.querySelector('.classif[data-id=\"c3-funcao\"] .cl-item button').click()")
    time.sleep(0.5)
    return ws.js("(function(){var e=JSON.parse(localStorage.getItem('ec_v1::cap04')||'{}');return !!e.quiz&&e.quiz['q3-1']!=null&&!!e.classif&&!!e.classif['c3-funcao']})()")


@teste("cap. 4: simulador de credibilidade do anúncio (pp. 79–80)")
def t4_credibilidade(ws, base):
    ir(ws, "bl-simulador")
    w = "document.querySelector('[data-widget=\"credibilidade\"]')"
    def cen(rx):
        return "[].filter.call(" + w + ".querySelectorAll('.w-cen'),function(x){return " + rx + ".test(x.textContent)})[0].click();"
    def o(k):
        return "w.querySelector('[data-out=\"" + k + "\"]').textContent"
    a = ws.js("(function(){var w=" + w + ";return " + o("ev") + "==='R$ 0,5 mi'&&" + o("lim") + "==='57%'&&/Vale seguir/.test(" + o("vered") + ")})()")
    b = ws.js("(function(){var w=" + w + ";" + cen("/investidores/") + "return " + o("ev") + "==='−R$ 0,9 mi'&&/Melhor adiar/.test(" + o("vered") + ")})()")
    c = ws.js("(function(){var w=" + w + ";" + cen("/fôlego/") + "return " + o("ev") + "==='R$ 1,2 mi'&&/Vale seguir/.test(" + o("vered") + ")})()")
    d = ws.js("(function(){var w=" + w + ";" + cen("/cresce pouco/") + "return " + o("ev") + "==='−R$ 0,1 mi'&&" + o("lim") + "==='29%'&&/Melhor adiar/.test(" + o("vered") + ")})()")
    return (a is True and b is True and c is True and d is True) or [a, b, c, d]


@teste("cap. 4: simulador do contra-ataque cruzado (pp. 84–85)")
def t4_cruzado(ws, base):
    ir(ws, "cz-simulador")
    w = "document.querySelector('[data-widget=\"cruzado\"]')"
    def cen(rx):
        return "[].filter.call(" + w + ".querySelectorAll('.w-cen'),function(x){return " + rx + ".test(x.textContent)})[0].click();"
    def o(k):
        return "w.querySelector('[data-out=\"" + k + "\"]').textContent"
    a = ws.js("(function(){var w=" + w + ";return " + o("cs") + "==='R$ 0,4 mi'&&" + o("am") + "==='R$ 5,5 mi'&&" + o("an") + "==='R$ 1,5 mi'&&" + o("dano") + "==='R$ 1,5 mi'&&/deixou de compensar/.test(" + o("vered") + ")})()")
    b = ws.js("(function(){var w=" + w + ";" + cen("/mercado menor/") + "return " + o("dano") + "==='R$ 0,6 mi'&&/aviso/.test(" + o("vered") + ")})()")
    c = ws.js("(function(){var w=" + w + ";" + cen("/parecidas/") + "return " + o("cs") + "==='R$ 3,0 mi'&&/sai cara/.test(" + o("vered") + ")})()")
    d = ws.js("(function(){var w=" + w + ";" + cen("/Sem presença/") + "return /não tem onde revidar/.test(" + o("vered") + ")})()")
    return (a is True and b is True and c is True and d is True) or [a, b, c, d]


@teste("cap. 4: manual carrega o exemplo, monta o mapa e gera relatório")
def t4_manual(ws, base):
    ir(ws, "m-manual")
    ws.js("document.querySelector('#sinais [data-acao=\"exemplo\"]').click()")
    time.sleep(0.3)
    ok1 = ws.js("(function(){var m=SIN.mapa();return m.length===3&&m[0].quad==='real'&&m[1].quad==='ruido'&&m[2].quad==='blefe'&&m[0].cred===0.75&&m[0].agr===0.375&&m[2].agr===0.75})()")
    ws.js("document.querySelector('#sinais button[data-ir=\"5\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var k=document.querySelector('#sinais [data-mapa]');return !!k&&k.querySelectorAll('.sm-real li').length===1&&k.querySelectorAll('.sm-blefe li').length===1&&k.querySelectorAll('.sm-ruido li').length===1&&k.querySelectorAll('.sm-seria li').length===0})()")
    ws.js("document.querySelector('#sinais button[data-ir=\"8\"]').click()")
    time.sleep(0.3)
    ok3 = ws.js("(function(){var r=document.querySelector('#sinais .relatorio');return !!r&&/Seção de padaria/.test(r.textContent)&&/Sinais registrados/.test(r.textContent)&&/Marca de combate/.test(r.textContent)&&/Possível blefe ou aviso/.test(r.textContent)})()")
    ok4 = ws.js("/^# Leitura de sinais/.test(SIN.relatorioTexto()) && /\\| Sinal \\|/.test(SIN.relatorioTexto())")
    if ok1 is True and ok2 is True and ok3 is True and ok4 is True:
        return True
    return [ok1, ok2, ok3, ok4]


@teste("cap. 4: registro aceita sinal novo, escapa o texto e remove")
def t4_registro(ws, base):
    ws.js("document.querySelector('#sinais button[data-ir=\"2\"]').click()")
    time.sleep(0.3)
    ws.js("document.querySelector('#sinais [data-acao=\"add-sinal\"]').click()")
    time.sleep(0.3)
    ws.js("(function(){var ins=document.querySelectorAll('#sinais .sin-linha .det-t > input');var i=ins[ins.length-1];i.value='<img src=x onerror=\"window.__xss4=1\">Processo novo';i.dispatchEvent(new Event('input',{bubbles:true}));"
          "var n=ins.length-1,s=document.querySelector('#k-st'+n);s.value='judicial';s.dispatchEvent(new Event('change',{bubbles:true}))})()")
    time.sleep(0.6)
    ok1 = ws.js("(function(){var bd=JSON.parse(localStorage.getItem('ec_v1::sinais'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;var s=d.sinais[3];return d.sinais.length===4&&/Processo novo/.test(s.nome)&&s.tipo==='judicial'})()")
    ws.js("document.querySelector('#sinais button[data-ir=\"8\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var r=document.querySelector('#sinais .relatorio');return !window.__xss4&&r.querySelector('img')===null&&/Processo novo/.test(r.textContent)&&/Ação judicial/.test(r.textContent)})()")
    ws.js("document.querySelector('#sinais button[data-ir=\"2\"]').click()")
    time.sleep(0.3)
    ws.js("(function(){var d=document.querySelectorAll('#sinais [data-acao=\"del-sinal\"]');d[d.length-1].click()})()")
    time.sleep(0.3)
    ok3 = ws.js("SIN.mapa().length===3 && document.querySelectorAll('#sinais .sin-linha').length===3")
    if ok1 is True and ok2 is True and ok3 is True:
        return True
    return [ok1, ok2, ok3]


@teste("cap. 4: importa a linha de base da análise do cap. 3")
def t4_importar(ws, base):
    ws.js("window.prompt=function(){return 'Leitura importada'}; document.querySelector('#sinais [data-acao=\"novo\"]').click()")
    time.sleep(0.3)
    ok = ws.js("(function(){var s=document.querySelector('#k-imp');if(!s)return 'sem select';var o=[].filter.call(s.options,function(o){return /Seção de padaria/.test(o.textContent)})[0];if(!o)return 'sem análise do cap. 3';s.value=o.value;"
               "document.querySelector('#sinais [data-acao=\"importar\"]').click();var bd=JSON.parse(localStorage.getItem('ec_v1::sinais'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;"
               "return d.origem===o.value&&/Padaria/.test(d.empresa)&&/Seção de padaria/.test(d.concorrente)&&/pão francês/.test(d.base.botoes)&&/encomendas/.test(d.base.movimentos)&&/^Não/.test(d.base.satisfeito)})()")
    return ok


@teste("cap. 4: impressão do relatório mostra só o relatório")
def t4_imprimir(ws, base):
    ws.js("document.querySelector('#sinais button[data-ir=\"8\"]').click()")
    time.sleep(0.3)
    ws.cmd("Emulation.setEmulatedMedia", media="print")
    ws.js("document.body.classList.add('imprimir-relatorio')")
    ok = ws.js("(function(){var rel=document.querySelector('#sinais .relatorio'),lead=document.querySelector('#m-manual .lead'),bar=document.querySelector('#sinais .diag-barra'),cab=document.querySelector('#sinais .dp-cab');"
               "return !!rel&&rel.offsetHeight>100&&lead.offsetHeight===0&&bar.offsetHeight===0&&cab.offsetHeight===0})()")
    ws.js("document.body.classList.remove('imprimir-relatorio')")
    ws.cmd("Emulation.setEmulatedMedia", media="")
    return ok


@teste("cap. 4: página inicial mostra o progresso do cap. 4 e as leituras")
def t4_hub(ws, base):
    abrir(ws, base, CAP4)
    ir(ws, "m-mapa")
    ws.js("document.querySelector('[data-concluir=\"m-mapa\"]').click()")
    time.sleep(0.4)
    abrir(ws, base, "/index.html")
    return ws.js("/1 de 12/.test(document.querySelector('[data-hub-cap=\"cap04\"] [data-hub-txt]').textContent) && /leituras de sinais/.test(document.querySelector('[data-hub-sin]').textContent) && !!document.querySelector('a.cap.ativo[href=\"capitulos/cap-04.html\"]')")


@teste("cap. 4: sem rolagem horizontal em 520px")
def t4_largura(ws, base):
    abrir(ws, base, CAP4, 520, 1600)
    res = []
    for h in ["", "m-conceito", "m-anuncios", "m-blefe", "m-comentarios", "m-acoes", "m-cruzado", "m-historia", "m-atualizacoes", "m-casos", "m-manual", "m-consulta"]:
        ir(ws, h)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    for passo in (2, 3, 5, 8):
        ws.js("document.querySelector('#sinais button[data-ir=\"%d\"]').click()" % passo)
        time.sleep(0.3)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    return all(res) or res


# ---------------- Capítulo 5 ----------------
@teste("cap. 5: índice e navegação lateral com 12 módulos")
def t5_indice(ws, base):
    abrir(ws, base, CAP5)
    return ws.js("document.querySelectorAll('#indice-cards li').length===12 && document.querySelectorAll('.nav-mod').length===12 && !!window.MOV && !window.SIN")


@teste("cap. 5: matriz do dilema do prisioneiro abre o quadro")
def t5_matriz(ws, base):
    ir(ws, "di-escolha")
    ws.js("document.querySelector('#m-dilema .mx-cel[data-q=\"dp-cc\"]').click()")
    return ws.js("/As duas cortam/.test(document.querySelector('#m-dilema .matriz-painel').textContent)")


@teste("cap. 5: questão e classificador funcionam e salvam em cap05")
def t5_quiz(ws, base):
    ir(ws, "m-dilema")
    ws.js("document.querySelector('.quiz[data-id=\"q2-1\"] li[data-ok] button').click()")
    ir(ws, "m-instabilidade")
    ws.js("document.querySelector('.classif[data-id=\"c3-estab\"] .cl-item button').click()")
    time.sleep(0.5)
    return ws.js("(function(){var e=JSON.parse(localStorage.getItem('ec_v1::cap05')||'{}');return !!e.quiz&&e.quiz['q2-1']!=null&&!!e.classif&&!!e.classif['c3-estab']})()")


def _sim5(ws, widget):
    w = "document.querySelector('[data-widget=\"" + widget + "\"]')"
    def cen(rx):
        return "[].filter.call(" + w + ".querySelectorAll('.w-cen'),function(x){return " + rx + ".test(x.textContent)})[0].click();"
    def o(k):
        return "w.querySelector('[data-out=\"" + k + "\"]').textContent"
    return w, cen, o


@teste("cap. 5: simulador do dilema (pp. 88–90)")
def t5_dilema(ws, base):
    ir(ws, "di-simulador")
    w, cen, o = _sim5(ws, "dilema")
    a = ws.js("(function(){var w=" + w + ";return " + o("coop") + "==='R$ 25 mi'&&" + o("corte") + "==='R$ 16 mi'&&" + o("lim") + "==='2,0 anos'&&/Manter o preço compensa/.test(" + o("vered") + ")})()")
    b = ws.js("(function(){var w=" + w + ";" + cen("/Uma rodada/") + "return " + o("coop") + "==='R$ 5 mi'&&" + o("corte") + "==='R$ 8 mi'&&/Cortar o preço compensa/.test(" + o("vered") + ")})()")
    c = ws.js("(function(){var w=" + w + ";" + cen("/Convivência longa/") + "return " + o("coop") + "==='R$ 40 mi'&&" + o("corte") + "==='R$ 22 mi'})()")
    d = ws.js("(function(){var w=" + w + ";" + cen("/Linha nova/") + "return " + o("coop") + "==='R$ 15 mi'&&" + o("corte") + "==='R$ 18 mi'&&" + o("lim") + "==='4,0 anos'})()")
    e = ws.js("(function(){var w=" + w + ";" + cen("/devastadora/") + "return " + o("coop") + "==='R$ 10 mi'&&" + o("corte") + "==='R$ 8 mi'&&" + o("lim") + "==='1,6 ano'&&" + o("m-mc") + "==='−R$ 1 mi'})()")
    return all(x is True for x in (a, b, c, d, e)) or [a, b, c, d, e]


@teste("cap. 5: simulador da demora e da dureza da retaliação (pp. 95–98)")
def t5_defasagem(ws, base):
    ir(ws, "am-simulador")
    w, cen, o = _sim5(ws, "defasagem")
    a = ws.js("(function(){var w=" + w + ";return " + o("total") + "==='−R$ 60 mil'&&" + o("lstar") + "==='7,2 meses'&&/pior do que começou/.test(" + o("vered") + ")})()")
    b = ws.js("(function(){var w=" + w + ";" + cen("/Rápida e branda/") + "return " + o("total") + "==='R$ 450 mil'&&/compensa/.test(" + o("vered") + ")})()")
    c = ws.js("(function(){var w=" + w + ";" + cen("/Lenta e dura/") + "return " + o("total") + "==='−R$ 240 mil'&&" + o("antes") + "==='R$ 480 mil'&&" + o("depois") + "==='−R$ 720 mil'})()")
    d = ws.js("(function(){var w=" + w + ";" + cen("/Lenta e moderada/") + "return " + o("total") + "==='R$ 480 mil'})()")
    e = ws.js("(function(){var w=" + w + ";" + cen("/não vem/") + "return " + o("total") + "==='R$ 1.440 mil'})()")
    return all(x is True for x in (a, b, c, d, e)) or [a, b, c, d, e]


@teste("cap. 5: simulador de negar a base ao entrante (pp. 99–100)")
def t5_base(ws, base):
    ir(ws, "de-simulador")
    w, cen, o = _sim5(ws, "base")
    a = ws.js("(function(){var w=" + w + ";return " + o("dmin") + "==='17%'&&" + o("tm") + "==='10,0 meses'&&/tende a ficar/.test(" + o("vered") + ")})()")
    b = ws.js("(function(){var w=" + w + ";" + cen("/Pacotes/") + "return " + o("custo") + "==='R$ 120 mil'&&" + o("tm") + "==='16,7 meses'&&" + o("fh") + "==='R$ 43,2 mil'&&/provável que recue/.test(" + o("vered") + ")})()")
    c = ws.js("(function(){var w=" + w + ";" + cen("/paciente/") + "return " + o("custo") + "==='R$ 240 mil'&&" + o("dmin") + "==='58%'&&/tende a ficar/.test(" + o("vered") + ")})()")
    d = ws.js("(function(){var w=" + w + ";" + cen("/exagerado/") + "return " + o("custo") + "==='R$ 240 mil'&&" + o("fh") + "==='R$ 14,4 mil'})()")
    return all(x is True for x in (a, b, c, d)) or [a, b, c, d]


@teste("cap. 5: manual carrega o exemplo, monta o mapa e gera relatório")
def t5_manual(ws, base):
    ir(ws, "m-manual")
    ws.js("document.querySelector('#movim [data-acao=\"exemplo\"]').click()")
    time.sleep(0.3)
    ok1 = ws.js("(function(){var m=MOV.mapa();return m.length===3&&m[0].quad==='janela'&&m[1].quad==='evite'&&m[2].quad==='limitado'&&m[0].lag===0.875&&m[0].dura===0.125&&m[1].dura===1})()")
    ws.js("document.querySelector('#movim button[data-ir=\"5\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var k=document.querySelector('#movim [data-mapa]');return !!k&&k.querySelectorAll('.mv-janela li').length===1&&k.querySelectorAll('.mv-evite li').length===1&&k.querySelectorAll('.mv-limitado li').length===1&&k.querySelectorAll('.mv-troca li').length===0&&document.querySelector('#k-esc').value==='0'})()")
    ws.js("document.querySelector('#movim button[data-ir=\"8\"]').click()")
    time.sleep(0.3)
    ok3 = ws.js("(function(){var r=document.querySelector('#movim .relatorio');return !!r&&/Seção de padaria/.test(r.textContent)&&/Jogadas em estudo/.test(r.textContent)&&/Janela de oportunidade/.test(r.textContent)&&/Jogada escolhida/.test(r.textContent)&&/Compromisso/.test(r.textContent)&&/56%/.test(r.textContent)})()")
    ok4 = ws.js("/^# Plano de movimento/.test(MOV.relatorioTexto()) && /\\| Jogada \\|/.test(MOV.relatorioTexto())")
    if ok1 is True and ok2 is True and ok3 is True and ok4 is True:
        return True
    return [ok1, ok2, ok3, ok4]


@teste("cap. 5: jogadas aceitam item novo, escapam o texto e removem")
def t5_jogadas(ws, base):
    ws.js("document.querySelector('#movim button[data-ir=\"2\"]').click()")
    time.sleep(0.3)
    ws.js("document.querySelector('#movim [data-acao=\"add-jogada\"]').click()")
    time.sleep(0.3)
    ws.js("(function(){var ins=document.querySelectorAll('#movim .mov-linha .det-t > input');var i=ins[ins.length-1];i.value='<img src=x onerror=\"window.__xss5=1\">Abrir aos domingos';i.dispatchEvent(new Event('input',{bubbles:true}));"
          "var n=ins.length-1,s=document.querySelector('#k-jt'+n);s.value='naoamea1';s.dispatchEvent(new Event('change',{bubbles:true}))})()")
    time.sleep(0.6)
    ok1 = ws.js("(function(){var bd=JSON.parse(localStorage.getItem('ec_v1::movimentos'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;var j=d.jogadas[3];return d.jogadas.length===4&&/Abrir aos domingos/.test(j.nome)&&j.tipo==='naoamea1'})()")
    ws.js("document.querySelector('#movim button[data-ir=\"8\"]').click()")
    time.sleep(0.3)
    ok2 = ws.js("(function(){var r=document.querySelector('#movim .relatorio');return !window.__xss5&&r.querySelector('img')===null&&/Abrir aos domingos/.test(r.textContent)&&/melhora os rivais mesmo que não sigam/.test(r.textContent)})()")
    ws.js("document.querySelector('#movim button[data-ir=\"2\"]').click()")
    time.sleep(0.3)
    ws.js("(function(){var d=document.querySelectorAll('#movim [data-acao=\"del-jogada\"]');d[0].click()})()")
    time.sleep(0.3)
    ok3 = ws.js("(function(){var bd=JSON.parse(localStorage.getItem('ec_v1::movimentos'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;return MOV.mapa().length===3&&document.querySelectorAll('#movim .mov-linha').length===3&&d.mapa.escolhida===''})()")
    if ok1 is True and ok2 is True and ok3 is True:
        return True
    return [ok1, ok2, ok3]


@teste("cap. 5: importa o ponto de partida da leitura de sinais do cap. 4")
def t5_importar(ws, base):
    ws.js("window.prompt=function(){return 'Plano importado'}; document.querySelector('#movim [data-acao=\"novo\"]').click()")
    time.sleep(0.3)
    ws.js("document.querySelector('#movim button[data-ir=\"0\"]').click()")
    time.sleep(0.3)
    ok = ws.js("(function(){var s=document.querySelector('#k-imp');if(!s)return 'sem select';var o=[].filter.call(s.options,function(o){return /Seção de padaria/.test(o.textContent)})[0];if(!o)return 'sem leitura do cap. 4';s.value=o.value;"
               "document.querySelector('#movim [data-acao=\"importar\"]').click();var bd=JSON.parse(localStorage.getItem('ec_v1::movimentos'));var d=bd.lista.filter(function(x){return x.id===bd.atual})[0].dados;"
               "return d.origem===o.value&&/Padaria/.test(d.empresa)&&/Seção de padaria/.test(d.concorrente)&&/pão francês/.test(d.base.botoes)&&/confirmam a linha de base/.test(d.sinais)&&/Resposta já definida/.test(d.sinais)})()")
    return ok


@teste("cap. 5: impressão do relatório mostra só o relatório")
def t5_imprimir(ws, base):
    ws.js("document.querySelector('#movim button[data-ir=\"8\"]').click()")
    time.sleep(0.3)
    ws.cmd("Emulation.setEmulatedMedia", media="print")
    ws.js("document.body.classList.add('imprimir-relatorio')")
    ok = ws.js("(function(){var rel=document.querySelector('#movim .relatorio'),lead=document.querySelector('#m-manual .lead'),bar=document.querySelector('#movim .diag-barra'),cab=document.querySelector('#movim .dp-cab');"
               "return !!rel&&rel.offsetHeight>50&&lead.offsetHeight===0&&bar.offsetHeight===0&&cab.offsetHeight===0})()")
    ws.js("document.body.classList.remove('imprimir-relatorio')")
    ws.cmd("Emulation.setEmulatedMedia", media="")
    return ok


@teste("cap. 5: página inicial mostra o progresso do cap. 5 e os planos")
def t5_hub(ws, base):
    abrir(ws, base, CAP5)
    ir(ws, "m-mapa")
    ws.js("document.querySelector('[data-concluir=\"m-mapa\"]').click()")
    time.sleep(0.4)
    abrir(ws, base, "/index.html")
    return ws.js("/1 de 12/.test(document.querySelector('[data-hub-cap=\"cap05\"] [data-hub-txt]').textContent) && /planos de movimento/.test(document.querySelector('[data-hub-mov]').textContent) && !!document.querySelector('a.cap.ativo[href=\"capitulos/cap-05.html\"]')")


@teste("cap. 5: sem rolagem horizontal em 520px")
def t5_largura(ws, base):
    abrir(ws, base, CAP5, 520, 1600)
    res = []
    for h in ["", "m-dilema", "m-instabilidade", "m-cooperativos", "m-ameacas", "m-defesa", "m-compromisso", "m-focais", "m-atualizacoes", "m-casos", "m-manual", "m-consulta"]:
        ir(ws, h)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    for passo in (1, 2, 3, 5, 8):
        ws.js("document.querySelector('#movim button[data-ir=\"%d\"]').click()" % passo)
        time.sleep(0.3)
        res.append(ws.js("document.documentElement.scrollWidth <= innerWidth"))
    return all(res) or res


def main():
    modo = sys.argv[1] if len(sys.argv) > 1 else ""
    capturar = modo in ("capturas", "so-capturas")
    # Serve uma cópia do site fora do OneDrive: lido direto da pasta sincronizada, o envio de um arquivo
    # recém-gravado às vezes trava no meio, e a página fica presa em "loading" (o HTML chega pela metade).
    servido = pathlib.Path(tempfile.mkdtemp(prefix="ec-site-"))
    shutil.copy2(RAIZ / "index.html", servido / "index.html")
    for pasta in ("capitulos", "assets"):
        shutil.copytree(RAIZ / pasta, servido / pasta)
    site = subprocess.Popen([sys.executable, "-m", "http.server", str(PORTA_SITE), "--bind", "127.0.0.1"],
                            cwd=servido, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    # Aquece o servidor
    for arq in ("index.html", CAP.lstrip("/"), CAP2.lstrip("/"), CAP3.lstrip("/"), CAP4.lstrip("/"), CAP5.lstrip("/"), "assets/css/guia.css", "assets/js/guia.js", "assets/js/diagnostico.js", "assets/js/estrategia.js", "assets/js/concorrentes.js", "assets/js/sinais.js", "assets/js/movimentos.js"):
        for _ in range(3):
            try:
                urllib.request.urlopen(f"http://127.0.0.1:{PORTA_SITE}/{arq}", timeout=90).read()
                break
            except Exception:  # noqa: BLE001
                time.sleep(1)
    perfil = tempfile.mkdtemp(prefix="ec-cdp-")
    edge = subprocess.Popen([EDGE, "--headless=new", "--disable-gpu", "--no-first-run", "--hide-scrollbars",
                             f"--remote-debugging-port={PORTA_CDP}", f"--user-data-dir={perfil}",
                             # sem isto, o Windows pode dar a janela headless como "encoberta" e as capturas travam
                             "--disable-features=CalculateNativeWinOcclusion", "--disable-backgrounding-occluded-windows",
                             "--disable-renderer-backgrounding", "--disable-background-timer-throttling", "about:blank"],
                            stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    falhas = 0
    try:
        alvo = None
        for _ in range(40):
            try:
                lista = json.load(urllib.request.urlopen(f"http://127.0.0.1:{PORTA_CDP}/json"))
                alvo = next(t for t in lista if t["type"] == "page")
                break
            except Exception:
                time.sleep(0.5)
        ws = WS(alvo["webSocketDebuggerUrl"])
        ws.servido = servido
        ws.cmd("Fetch.enable", patterns=[{"urlPattern": f"http://127.0.0.1:{PORTA_SITE}/*", "requestStage": "Request"}])
        ws.cmd("Page.enable")
        ws.cmd("Runtime.enable")
        ws.cmd("Page.bringToFront")
        base = f"http://127.0.0.1:{PORTA_SITE}"
        for nome, f in ([] if modo == "so-capturas" else TESTES):
            try:
                ok = f(ws, base)
            except Exception as e:  # noqa: BLE001
                ok = f"exceção: {e}"
            if ok is True:
                print("OK   ", nome)
            else:
                falhas += 1
                print("FALHA", nome, "->", ok)
        if ws.excecoes:
            falhas += len(ws.excecoes)
            for e in ws.excecoes:
                print("ERRO JS:", e)
        else:
            print("OK    nenhum erro de JavaScript nas páginas")

        if capturar:
            saida = RAIZ / "capturas"
            saida.mkdir(exist_ok=True)
            abrir(ws, base, CAP, limpar=True)
            for nome, pagina, sel, w, h in CAPTURAS:
                t0 = time.time()
                abrir(ws, base, pagina, w, h)
                t1 = time.time()
                if sel:
                    ws.js("(function(){document.documentElement.style.scrollBehavior='auto';if(window.EC&&EC.abrir&&document.body.hasAttribute('data-cap')){EC.abrir(%s)}else{var el=document.getElementById(%s);if(el)window.scrollTo(0,el.getBoundingClientRect().top+scrollY-70)}})()" % (json.dumps(sel), json.dumps(sel)))
                    time.sleep(0.8)
                png = ws.captura(w, h)
                (saida / f"{nome}.png").write_bytes(base64.b64decode(png))
                print(f"  {nome}: abrir {t1 - t0:.1f}s, total {time.time() - t0:.1f}s")
            # diagnóstico preenchido com o exemplo: um passo de força, a síntese e o relatório
            for w, h, pre in ((1366, 1900, "c1-diag"), (520, 2600, "m-c1-diag")):
                abrir(ws, base, CAP, w, h)
                ws.js("EC.abrir('m-manual')")
                time.sleep(0.4)
                if ws.js("document.querySelectorAll('#diag-sel option').length") < 2:
                    ws.js("document.querySelector('[data-diag=\"exemplo\"]').click()")
                    time.sleep(0.4)
                for passo, nome in ((3, "rivalidade"), (8, "sintese"), (11, "relatorio")):
                    ws.js("document.querySelector('.diag-passos button[data-ir=\"%d\"]').click();"
                          "window.scrollTo(0, document.getElementById('diag').getBoundingClientRect().top + scrollY - 70)" % passo)
                    time.sleep(0.6)
                    png = ws.captura(w, h)
                    (saida / f"{pre}-{nome}.png").write_bytes(base64.b64decode(png))
            # análise de concorrente preenchida com o exemplo: metas, matriz defensiva e relatório
            for w, h, pre in ((1366, 1900, "c3-conc"), (520, 2600, "m-c3-conc")):
                abrir(ws, base, CAP3, w, h)
                ws.js("EC.abrir('m-manual')")
                time.sleep(0.4)
                if not ws.js("[].some.call(document.querySelectorAll('#conc-sel option'),function(o){return /Seção de padaria/.test(o.textContent)})"):
                    ws.js("document.querySelector('#concorr [data-acao=\"exemplo\"]').click()")
                    time.sleep(0.4)
                for passo, nome in ((1, "metas"), (7, "matriz"), (10, "relatorio")):
                    ws.js("document.querySelector('#concorr .diag-passos button[data-ir=\"%d\"]').click();"
                          "window.scrollTo(0, document.getElementById('concorr').getBoundingClientRect().top + scrollY - 70)" % passo)
                    time.sleep(0.6)
                    png = ws.captura(w, h)
                    (saida / f"{pre}-{nome}.png").write_bytes(base64.b64decode(png))
            # leitura de sinais preenchida com o exemplo: registro, mapa e relatório
            for w, h, pre in ((1366, 1900, "c4-sin"), (520, 2600, "m-c4-sin")):
                abrir(ws, base, CAP4, w, h)
                ws.js("EC.abrir('m-manual')")
                time.sleep(0.4)
                if not ws.js("[].some.call(document.querySelectorAll('#sin-sel option'),function(o){return /Seção de padaria/.test(o.textContent)})"):
                    ws.js("document.querySelector('#sinais [data-acao=\"exemplo\"]').click()")
                    time.sleep(0.4)
                for passo, nome in ((2, "registro"), (5, "mapa"), (8, "relatorio")):
                    ws.js("document.querySelector('#sinais .diag-passos button[data-ir=\"%d\"]').click();"
                          "window.scrollTo(0, document.getElementById('sinais').getBoundingClientRect().top + scrollY - 70)" % passo)
                    time.sleep(0.6)
                    png = ws.captura(w, h)
                    (saida / f"{pre}-{nome}.png").write_bytes(base64.b64decode(png))
            # plano de movimento preenchido com o exemplo: jogadas, mapa e relatório
            for w, h, pre in ((1366, 1900, "c5-mov"), (520, 2600, "m-c5-mov")):
                abrir(ws, base, CAP5, w, h)
                ws.js("EC.abrir('m-manual')")
                time.sleep(0.4)
                if not ws.js("[].some.call(document.querySelectorAll('#mov-sel option'),function(o){return /Seção de padaria/.test(o.textContent)})"):
                    ws.js("document.querySelector('#movim [data-acao=\"exemplo\"]').click()")
                    time.sleep(0.4)
                else:
                    ws.js("(function(){var s=document.querySelector('#mov-sel');var o=[].filter.call(s.options,function(o){return /Seção de padaria/.test(o.textContent)})[0];s.value=o.value;s.dispatchEvent(new Event('change',{bubbles:true}))})()")
                    time.sleep(0.4)
                for passo, nome in ((3, "demora"), (5, "mapa"), (8, "relatorio")):
                    ws.js("document.querySelector('#movim .diag-passos button[data-ir=\"%d\"]').click();"
                          "window.scrollTo(0, document.getElementById('movim').getBoundingClientRect().top + scrollY - 70)" % passo)
                    time.sleep(0.6)
                    png = ws.captura(w, h)
                    (saida / f"{pre}-{nome}.png").write_bytes(base64.b64decode(png))
            print(f"capturas em {saida}")
    finally:
        encerrar(edge)
        encerrar(site)
        shutil.rmtree(servido, ignore_errors=True)
    print("FALHAS:", falhas)
    sys.exit(1 if falhas else 0)


if __name__ == "__main__":
    main()
