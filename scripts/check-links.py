"""Integridade de links da vitrine do ipva-por-placa-api (A174).

Valida, sem dependencia externa, os links e imagens de README,
documentacao Markdown e paginas HTML do repositorio:

* destino interno inexistente reprova;
* ancora interna sem titulo ou id correspondente reprova;
* imagem interna inexistente reprova;
* URL externa com 404 ou 410 definitivo, apos novas tentativas
  registradas, reprova;
* URL externa fora do ar ou com bloqueio de robo vira aviso
  explicito e nunca mascara link interno morto;
* URL de canario nunca e acessada, so reconhecida com registro.

A rede usa um abridor restrito a HTTP e HTTPS: nenhum outro
esquema e aberto, mesmo que um documento aponte para ele.

Uso:
    python3 scripts/check-links.py [--offline] [--root CAMINHO]
    python3 scripts/check-links.py --self-test
"""

from __future__ import annotations

import argparse
import html as html_mod
import os
import re
import sys
import tempfile
import time
import unicodedata
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

IGNORAR_DIRETORIOS = {
    ".git", "node_modules", "dist", "build", "coverage", "vendor",
    ".venv", "venv", "__pycache__", ".next", "out", "target",
    "reports", ".stryker-tmp",
}
EXTENSOES = {".md", ".markdown", ".html", ".htm"}
RE_MD_LINK = re.compile(r"!?\[[^\]]*\]\(\s*(<[^>]+>|[^)\s]+)(?:\s+\"[^\"]*\")?\s*\)")
RE_MD_REF = re.compile(r"^\s{0,3}\[[^\]]+\]:\s*(<[^>]+>|\S+)", re.MULTILINE)
RE_HTML = re.compile(r"""(?:href|src)\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
RE_TITULO = re.compile(r"^#{1,6}\s+(.+?)\s*#*\s*$", re.MULTILINE)
RE_ID = re.compile(r"""(?:id|name)\s*=\s*["']([^"']+)["']""", re.IGNORECASE)
RE_CODIGO = re.compile(r"```.*?```|~~~.*?~~~|`[^`\n]*`", re.DOTALL)
RE_CANARIO = re.compile(r"https://(?:[a-z0-9-]+\.)?canarytokens\.", re.IGNORECASE)


def slug(titulo: str, sem_acento: bool = False) -> str:
    texto = re.sub(r"\[([^\]]*)\]\([^)]*\)", r"\1", titulo)
    texto = re.sub(r"<[^>]+>", "", texto)
    if sem_acento:
        texto = unicodedata.normalize("NFKD", texto)
        texto = "".join(c for c in texto if not unicodedata.combining(c))
    texto = texto.lower().strip()
    texto = re.sub(r"[^\w\s-]", "", texto, flags=re.UNICODE)
    return re.sub(r"\s", "-", texto).strip("-")


def ancoras_do_arquivo(texto: str) -> set[str]:
    ancoras: set[str] = set()
    for titulo in RE_TITULO.findall(texto):
        ancoras.add(slug(titulo))
        ancoras.add(slug(titulo, sem_acento=True))
    for ident in RE_ID.findall(texto):
        ancoras.add(ident)
        ancoras.add(ident.lower())
    return ancoras


def extrair_links(texto: str) -> list[str]:
    sem_codigo = RE_CODIGO.sub(" ", texto)
    links: list[str] = []
    for padrao in (RE_MD_LINK, RE_MD_REF, RE_HTML):
        for bruto in padrao.findall(sem_codigo):
            alvo = bruto.strip().strip("<>").strip()
            if alvo:
                links.append(html_mod.unescape(alvo))
    return links


def abridor_restrito() -> urllib.request.OpenerDirector:
    """Abridor so com HTTP/HTTPS: esquema fora disso nao abre."""
    abridor = urllib.request.OpenerDirector()
    abridor.add_handler(urllib.request.HTTPHandler())
    abridor.add_handler(urllib.request.HTTPSHandler())
    abridor.add_handler(urllib.request.HTTPRedirectHandler())
    abridor.add_handler(urllib.request.HTTPErrorProcessor())
    return abridor


def conferir_externo(url: str, tentativas: int) -> tuple[str, str]:
    """(estado, detalhe): ok, morto definitivo ou aviso."""
    partes = urllib.parse.urlsplit(url)
    if partes.scheme not in ("http", "https") or not partes.netloc:
        return "morto", f"esquema nao permitido: {partes.scheme or 'vazio'}"
    ultimo = ""
    for tentativa in range(1, tentativas + 1):
        pedido = urllib.request.Request(
            url, method="GET",
            headers={"User-Agent": "ipva-por-placa-api-check-links"},
        )
        try:
            with abridor_restrito().open(pedido, timeout=15) as resposta:
                resposta.read(2048)
                return "ok", f"HTTP {resposta.status}"
        except urllib.error.HTTPError as erro:
            ultimo = f"HTTP {erro.code}"
            if erro.code in (404, 410):
                if tentativa == tentativas:
                    return "morto", ultimo
            elif erro.code in (401, 403, 405, 429):
                return "aviso", f"{ultimo} (bloqueio de robo ou metodo)"
        except Exception as erro:  # rede fora, DNS, timeout
            ultimo = f"{type(erro).__name__}: {erro}"
        if tentativa < tentativas:
            time.sleep(min(2 * tentativa, 5))
    return "aviso", f"sem resposta apos {tentativas} tentativas ({ultimo})"


def conferir(raiz: Path, offline: bool, tentativas: int) -> tuple[list[str], list[str], int]:
    falhas: list[str] = []
    avisos: list[str] = []
    conferidos = 0
    arquivos: list[Path] = []
    for caminho in sorted(raiz.rglob("*")):
        if any(parte in IGNORAR_DIRETORIOS for parte in caminho.relative_to(raiz).parts):
            continue
        if caminho.is_file() and caminho.suffix.lower() in EXTENSOES:
            arquivos.append(caminho)
    cache_ancoras: dict[Path, set[str]] = {}

    def ancoras(caminho: Path) -> set[str]:
        if caminho not in cache_ancoras:
            try:
                texto = caminho.read_text(encoding="utf-8", errors="replace")
            except OSError:
                texto = ""
            cache_ancoras[caminho] = ancoras_do_arquivo(texto)
        return cache_ancoras[caminho]

    externos: dict[str, list[str]] = {}
    for arquivo in arquivos:
        rel = arquivo.relative_to(raiz).as_posix()
        texto = arquivo.read_text(encoding="utf-8", errors="replace")
        for alvo in extrair_links(texto):
            conferidos += 1
            if RE_CANARIO.search(alvo):
                avisos.append(f"{rel}: canario reconhecido e nao acessado")
                continue
            if alvo.startswith(("mailto:", "tel:", "data:", "javascript:")):
                continue
            if alvo.startswith(("http://", "https://")):
                externos.setdefault(alvo, []).append(rel)
                continue
            caminho_alvo, _, ancora = alvo.partition("#")
            caminho_alvo = urllib.parse.unquote(caminho_alvo.split("?")[0])
            if not caminho_alvo:
                destino = arquivo
            elif caminho_alvo.startswith("/"):
                destino = raiz / caminho_alvo.lstrip("/")
            else:
                destino = (arquivo.parent / caminho_alvo).resolve()
                try:
                    destino.relative_to(raiz.resolve())
                except ValueError:
                    falhas.append(f"{rel}: link escapa do repositorio: {alvo}")
                    continue
            if destino.is_dir():
                destino = destino / "index.html"
            if not destino.exists():
                falhas.append(f"{rel}: destino interno inexistente: {alvo}")
                continue
            if ancora and destino.suffix.lower() in EXTENSOES:
                ancora_dec = urllib.parse.unquote(ancora)
                if ancora_dec not in ancoras(destino) and ancora_dec.lower() not in ancoras(destino):
                    falhas.append(f"{rel}: ancora inexistente: {alvo}")
    if not offline:
        for url, origens in sorted(externos.items()):
            estado, detalhe = conferir_externo(url, tentativas)
            if estado == "morto":
                falhas.append(f"{origens[0]}: link externo morto {url} ({detalhe})")
            elif estado == "aviso":
                avisos.append(f"{origens[0]}: link externo nao confirmado {url} ({detalhe})")
    return falhas, avisos, conferidos


def self_test() -> int:
    with tempfile.TemporaryDirectory() as tmp:
        raiz = Path(tmp)
        (raiz / "README.md").write_text(
            "# Titulo\n\n[ok](docs/guia.md#secao-um) [quebrado](docs/sumiu.md) "
            "[ancora](docs/guia.md#nao-existe) ![img](img/falta.png)\n",
            encoding="utf-8",
        )
        (raiz / "docs").mkdir()
        (raiz / "docs" / "guia.md").write_text("# Guia\n\n## Secao um\n", encoding="utf-8")
        falhas, _avisos, _n = conferir(raiz, offline=True, tentativas=1)
        texto = "\n".join(falhas)
        esperados = ["docs/sumiu.md", "nao-existe", "img/falta.png"]
        faltando = [e for e in esperados if e not in texto]
        if faltando or len(falhas) != 3:
            print(f"FALHA self-test: falhas={falhas} faltando={faltando}")
            return 1
        (raiz / "README.md").write_text(
            "# Titulo\n\n[ok](docs/guia.md#secao-um)\n", encoding="utf-8")
        falhas, _avisos, _n = conferir(raiz, offline=True, tentativas=1)
        if falhas:
            print(f"FALHA self-test: link integro reprovado: {falhas}")
            return 1
    print("OK self-test check-links: fixture quebrada reprova nos 3 casos e link integro passa.")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--offline", action="store_true", help="so links internos")
    parser.add_argument("--root", default=".", help="raiz do repositorio")
    parser.add_argument("--retries", type=int, default=3)
    parser.add_argument("--self-test", action="store_true")
    args = parser.parse_args()
    if args.self_test:
        return self_test()
    raiz = Path(args.root).resolve()
    falhas, avisos, conferidos = conferir(raiz, args.offline, max(1, args.retries))
    for aviso in avisos:
        print(f"AVISO {aviso}")
    if falhas:
        print(f"FALHA links: {len(falhas)} problema(s) em {conferidos} links conferidos:")
        for falha in falhas:
            print(f"  - {falha}")
        return 1
    print(f"OK links: {conferidos} links conferidos, nenhum destino interno, ancora ou imagem quebrada.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
