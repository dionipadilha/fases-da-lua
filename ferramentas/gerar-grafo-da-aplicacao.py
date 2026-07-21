# *********************************************************************
# FERRAMENTA · gerar-grafo-da-aplicacao
# ---------------------------------------------------------------------
# Regenera o mapa da aplicação pura (só src/ — sem testes, docs ou
# tooling) em graphify-out/aplicacao/ e AUDITA as fronteiras da
# arquitetura (fitness function): fronteira do domínio, vizinhança do
# painel de configuração e hub único na composição. Violações fazem o
# comando falhar alto. Uso: npm run grafo
#
# Receita versionada, bolo ignorado: o artefato é regenerável e fica
# fora do git; este script é a capacidade permanente de regenerá-lo.
# *********************************************************************

import json
import statistics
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
    from graphify.extract import extract
    from graphify.build import build_from_json
    from graphify.cluster import cluster
    from graphify.analyze import god_nodes
    from graphify.export import to_json, to_html
    import networkx as nx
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


# Regras auditáveis: quem PODE tocar o quê (por prefixo de id — estável).
PERMITIDOS_NA_FRONTEIRA = ("principal", "adaptadores_geometria_da_fase")


def metricas_estruturais(G, comunidades):
    """Mede a topologia e audita as regras da arquitetura."""
    rotulo = lambda n: G.nodes[n].get("label", n)
    graus = sorted((g for _, g in G.degree()), reverse=True)

    bt = nx.betweenness_centrality(G)
    top_bt = sorted(bt.items(), key=lambda x: -x[1])[:3]

    no_para_comunidade = {
        n: cid for cid, membros in comunidades.items() for n in membros
    }
    entre = [
        (u, v) for u, v in G.edges()
        if no_para_comunidade.get(u) != no_para_comunidade.get(v)
    ]

    violacoes = []

    # Regra 1: só composição e núcleo geométrico tocam o domínio.
    dominio = {n for n in G.nodes if n.startswith("dominio_")}
    borda_dominio = [
        (u, v) for u, v in G.edges() if (u in dominio) != (v in dominio)
    ]
    for u, v in borda_dominio:
        externo = v if u in dominio else u
        if not externo.startswith(PERMITIDOS_NA_FRONTEIRA):
            violacoes.append(f"domínio tocado por {rotulo(externo)}")

    # Regra 2: só composição e núcleo geométrico leem o painel.
    painel = {n for n in G.nodes if "configuracao" in n}
    for n in painel:
        for viz in G.neighbors(n):
            if viz not in painel and not viz.startswith(PERMITIDOS_NA_FRONTEIRA):
                violacoes.append(f"painel de configuração lido por {rotulo(viz)}")

    # Regra 3: o único hub permitido é a raiz de composição.
    if top_bt and not top_bt[0][0].startswith("principal"):
        violacoes.append(
            f"maior betweenness não é a raiz de composição: {rotulo(top_bt[0][0])}"
        )

    maior = max(nx.connected_components(G), key=len)
    S = G.subgraph(maior)

    return {
        "nos": G.number_of_nodes(),
        "arestas": G.number_of_edges(),
        "comunidades": len(comunidades),
        "graus": {
            "max": graus[0],
            "mediana": statistics.median(graus),
            "media": round(statistics.mean(graus), 2),
        },
        "betweenness_top": [
            {"no": rotulo(n), "valor": round(v, 3)} for n, v in top_bt
        ],
        "arestas_entre_comunidades_pct": round(100 * len(entre) / G.number_of_edges()),
        "fronteira_do_dominio": len(borda_dominio),
        "diametro": nx.diameter(S),
        "caminho_medio": round(nx.average_shortest_path_length(S), 2),
        "componentes": nx.number_connected_components(G),
        "violacoes": violacoes,
    }


def principal():
    origem = RAIZ / "src"
    # rglob direto: a árvore tem forma conhecida (só .js) — dispensa o
    # detect() do graphify, que gravaria um graphify-out/ DENTRO de src/
    # (índice de stat), poluindo a árvore de código. Pelo mesmo motivo,
    # cache_root=None: 22 arquivos extraem num piscar, sem cache.
    arquivos = sorted(origem.rglob("*.js"))

    extracao = extract(arquivos, cache_root=None)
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

    m = metricas_estruturais(G, comunidades)
    (SAIDA / "metricas.json").write_text(
        json.dumps(m, indent=2, ensure_ascii=False), encoding="utf-8"
    )
    bt = ", ".join(f"{x['no']}={x['valor']}" for x in m["betweenness_top"])
    print(f"   Betweenness: {bt}")
    print(f"   Graus: max={m['graus']['max']} mediana={m['graus']['mediana']} "
          f"· {m['arestas_entre_comunidades_pct']}% das arestas entre comunidades")
    print(f"   Fronteira do domínio: {m['fronteira_do_dominio']} arestas "
          f"· diâmetro={m['diametro']} · caminho médio={m['caminho_medio']}")
    print(f"   → {SAIDA / 'graph.html'}  ·  métricas em metricas.json")

    if m["violacoes"]:
        print()
        for v in m["violacoes"]:
            print(f"⚠️  ARQUITETURA VIOLADA: {v}")
        sys.exit(1)
    print("   Fronteiras auditadas: ✓ domínio · ✓ painel · ✓ hub único")


if __name__ == "__main__":
    principal()
