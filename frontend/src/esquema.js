// Posições na ordem do desenho: direita externa, direita interna, esquerda interna, esquerda externa.
const simples = (titulo, d, e) => ({ titulo, posicoes: [d, null, null, e] });
const duplo = (titulo, p) => ({ titulo, posicoes: [`${p}DE`, `${p}DI`, `${p}EI`, `${p}EE`] });

const DIANTEIRO = simples("Dianteiro", "DD", "DE");
const SEGUNDO_DIANTEIRO = simples("2º dianteiro", "2DD", "2DE");
const TRACAO = duplo("Tração", "T");
const eixo = (n) => duplo(`${n}º eixo`, n);

const ESQUEMAS = {
  // Na frota, a carreta de 2 eixos é lançada nos eixos 2 e 3.
  "CARRETA 2": [eixo(2), eixo(3)],
  "CARRETA 3": [eixo(1), eixo(2), eixo(3)],
  "CARRETA 4": [eixo(1), eixo(2), eixo(3), eixo(4)],
  "4X2": [DIANTEIRO, TRACAO],
  "6X2": [DIANTEIRO, TRACAO, eixo(3)],
  "6X4": [DIANTEIRO, TRACAO, eixo(3)],
  "8X2": [DIANTEIRO, SEGUNDO_DIANTEIRO, TRACAO, eixo(3)],
};

function chaveDoTipo(tipo) {
  const t = String(tipo || "").toUpperCase();
  const eixos = t.match(/CARRETA\s*0?([234])/);
  return eixos ? `CARRETA ${eixos[1]}` : t.match(/\d\s?X\s?\d/)?.[0].replace(/\s/g, "");
}

export function montarEsquema(tipo, ocupadas) {
  const eixos = ESQUEMAS[chaveDoTipo(tipo)] || [];
  const previstas = eixos.flatMap((e) => e.posicoes).filter(Boolean);
  const estepes = ocupadas.filter((p) => p.startsWith("ESTEPE"));

  return {
    eixos,
    previstas,
    vagas: previstas.filter((p) => !ocupadas.includes(p)),
    estepes: estepes.length ? estepes : ["ESTEPE1"],
    // Lançado numa posição que o tipo do veículo não tem: aparece à parte, nunca some.
    extras: ocupadas.filter((p) => !previstas.includes(p) && !p.startsWith("ESTEPE")),
  };
}
