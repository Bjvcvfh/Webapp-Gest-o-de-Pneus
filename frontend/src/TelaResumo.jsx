import { STATUS, km, minusculo } from "./util.js";

function parte(n, total) {
  if (!n) return "-";
  if (n / total < 0.001) return "menos de 0,1%";
  return (n / total).toLocaleString("pt-BR", { style: "percent", maximumFractionDigits: 1 });
}

export default function TelaResumo({ pneus, veiculos, onVerStatus }) {
  const estoque = pneus.filter((p) => p.status === "ESTOQUE");
  const medidas = [...new Set(pneus.map((p) => p.medida))];
  const linhas = medidas
    .map((m) => [m || "Sem medida", estoque.filter((p) => p.medida === m).length, pneus.filter((p) => p.medida === m && p.status === "EM USO").length])
    .sort((a, b) => b[1] - a[1]);

  return (
    <section className="pagina">
      <h1>{km(pneus.length)} pneus e {km(veiculos.length)} veículos</h1>
      <div className="duas-colunas">
        <div>
          <h2>Onde estão os pneus</h2>
          <table>
            <thead><tr><th>Status</th><th className="num">Pneus</th><th className="num">Do total</th></tr></thead>
            <tbody>
              {STATUS.map((s) => {
                const n = pneus.filter((p) => p.status === s).length;
                return (
                  <tr key={s}>
                    <td><button type="button" className="ligacao capital" onClick={() => onVerStatus(s)}>{minusculo(s)}</button></td>
                    <td className="num"><b className="grande">{km(n)}</b></td>
                    <td className="num">{parte(n, pneus.length)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div>
          <h2>Estoque por medida</h2>
          <table>
            <thead><tr><th>Medida</th><th className="num">Em estoque</th><th className="num">Em uso</th></tr></thead>
            <tbody>
              {linhas.map(([m, livres, uso]) => (
                <tr key={m}><td>{m}</td><td className="num"><b className="grande">{km(livres)}</b></td><td className="num">{km(uso)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  );
}
