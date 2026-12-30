import { API_URL } from "./util.js";

const RELATORIOS = [
  ["exportar-excel", "Movimentações", "Histórico geral de entradas, saídas, veículos, posições, KM rodado e status."],
  ["exportar-pneus-estoque", "Pneus em estoque", "Fogo, medida, marca, modelo, valor e observação."],
  ["exportar-pneus-recapagem", "Pneus em recapagem", "Todos os pneus que estão em recapagem."],
  ["exportar-pneus-conserto", "Pneus em conserto", "Data de entrada, custos adicionais e observação."],
  ["exportar-custos-pneus", "Custos dos pneus", "Valor de compra, custos adicionais e custo total de cada pneu."],
  ["exportar-pneus-descartados", "Pneus descartados", "Valor de compra, custos adicionais e custo total."],
  ["exportar-veiculos", "Veículos", "Placa, modelo, tipo, KM atual e quantidade de pneus aplicados."],
];

export default function TelaRelatorios() {
  return (
    <section className="pagina estreita">
      <h1>Relatórios em Excel</h1>
      <ul className="relatorios">
        {RELATORIOS.map(([rota, nome, descricao]) => (
          <li key={rota}>
            <div><h2>{nome}</h2><p>{descricao}</p></div>
            <a className="botao" href={`${API_URL}/${rota}`} aria-label={`Baixar ${nome}`}>Baixar</a>
          </li>
        ))}
      </ul>
    </section>
  );
}
