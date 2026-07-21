# *********************************************************************
# FERRAMENTA · gerar-grafo-da-aplicacao
# ---------------------------------------------------------------------
# Regenera o mapa da aplicação pura (só src/ — sem testes, docs ou
# tooling) em graphify-out/aplicacao/. Uso: npm run grafo
#
# Receita versionada, bolo ignorado: o artefato é regenerável e fica
# fora do git; este script é a capacidade permanente de regenerá-lo.
# *********************************************************************

import subprocess
import sys
from pathlib import Path

# Consoles Windows podem estar em cp1252; o mapa fala UTF-8.
sys.stdout.reconfigure(encoding="utf-8", errors="replace")

RAIZ = Path(__file__).resolve().parent.parent
SAIDA = RAIZ / "graphify-out" / "aplicacao"


def falha_amigavel():
    print("❌ graphify não encontrado neste Python.")
    print("   Instale com:  pip install graphifyy   (ou: uv tool install graphifyy)")
    print("   Docs: https://pypi.org/project/graphifyy/")
    sys.exit(1)


try:
    from graphify.detect import detect
    from graphify.extract import collect_files, extract
    from graphify.build import build_from_json
    from graphify.cluster import cluster
    from graphify.analyze import god_nodes
    from graphify.export import to_json, to_html
except ImportError:
    # Autocura: tentar o interpretador registrado pelo próprio graphify.
    registrado = RAIZ / "graphify-out" / ".graphify_python"
    if registrado.exists():
        interprete = registrado.read_text(encoding="utf-8").strip()
        if Path(interprete) != Path(sys.executable):
            sys.exit(subprocess.run([interprete, __file__]).returncode)
    falha_amigavel()


# Rótulos por CONTEÚDO, nunca por ID de comunidade — IDs não são
# estáveis entre execuções (lição 14: derivar, não espelhar).
PADROES = [
    ("seletor_de_renderizador", "Seletor de Renderizador"),
    ("seletor_de_hemisferio", "Seletor de Hemisfério"),
    ("renderizador_alternavel", "Strategy do Renderizador"),
    ("controles_da_animacao", "Controles da Animação"),
    ("animacao_do_ciclo", "Animação do Ciclo"),
    ("atalhos_de_teclado", "Atalhos de Teclado"),
    ("anunciador", "Anunciadores"),
    ("geometria_da_fase", "Renderização & Núcleo Geométrico"),
    ("renderizador", "Renderização & Núcleo Geométrico"),
    ("entrada_do_ciclo", "Entrada do Ciclo"),
    ("controle_deslizante", "Entrada do Ciclo"),
    ("dominio_", "Domínio Lunar"),
    ("configuracao", "Configuração"),
    ("atualizar_lua", "Caso de Uso"),
    ("principal", "Composição"),
]


def rotular(membros):
    placares = [(sum(1 for m in membros if padrao in m), rotulo)
                for padrao, rotulo in PADROES]
    melhor = max(placares, key=lambda p: p[0])
    return melhor[1] if melhor[0] > 0 else "Comunidade"


def principal():
    origem = RAIZ / "src"
    deteccao = detect(origem)
    arquivos = []
    for f in deteccao.get("files", {}).get("code", []):
        p = Path(f)
        arquivos.extend(collect_files(p) if p.is_dir() else [p])

    extracao = extract(arquivos, cache_root=origem)
    G = build_from_json(extracao, root=str(origem), directed=False)
    comunidades = cluster(G)
    rotulos = {cid: rotular(membros) for cid, membros in comunidades.items()}

    SAIDA.mkdir(parents=True, exist_ok=True)
    to_json(G, comunidades, str(SAIDA / "graph.json"),
            force=True, community_labels=rotulos)
    to_html(G, comunidades, str(SAIDA / "graph.html"),
            community_labels=rotulos)

    print(f"🌙 Grafo da aplicação: {G.number_of_nodes()} nós, "
          f"{G.number_of_edges()} arestas, {len(comunidades)} comunidades")
    for cid, membros in sorted(comunidades.items()):
        print(f"   {rotulos[cid]} ({len(membros)})")
    conectados = god_nodes(G)[:3]
    if conectados:
        mais = ", ".join(f"{g['label']} ({g['degree']})" for g in conectados)
        print(f"   Mais conectados: {mais}")
    print(f"   → {SAIDA / 'graph.html'}")


if __name__ == "__main__":
    principal()
