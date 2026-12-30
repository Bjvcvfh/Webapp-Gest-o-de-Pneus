import { useState } from "react";
import ListaLateral from "./ListaLateral.jsx";
import { FormStatus } from "./Movimentos.jsx";
import { STATUS, acharPneu, dia, km, minusculo, nomePneu, nomePosicao, reais, useConsulta } from "./util.js";

export default function TelaPneu({ fogo, abrir, filtro, setFiltro, pneus, ...resto }) {
  const [termo, setTermo] = useState("");
  const { dados, erro, recarregar } = useConsulta(fogo && `/consulta-pneu/${encodeURIComponent(fogo)}`);

  const procurado = termo.trim().toUpperCase();
  // Número exato aparece sempre, mesmo fora do filtro de status.
  const itens = pneus
    .filter((p) => (!filtro || p.status === filtro || String(p.fogo).toUpperCase() === procurado) && `${p.fogo} ${p.marca} ${p.modelo}`.toUpperCase().includes(procurado))
    .map((p) => ({ chave: String(p.fogo), linha: `${nomePneu(p)}, ${minusculo(p.status)}` }));

  return (
    <div className={`tela-lista ${fogo ? "com-item" : ""}`}>
      <ListaLateral
        rotulo="Número de fogo ou marca"
        exemplo="Ex.: 9805"
        {...{ termo, setTermo, itens }}
        atual={fogo}
        abrir={(f) => { setTermo(""); abrir(f); }}
      >
        <label className="filtro">
          Status
          <select value={filtro} onChange={(e) => { setFiltro(e.target.value); abrir(""); }}>
            <option value="">Todos</option>
            {STATUS.map((s) => <option key={s} value={s}>{s[0] + minusculo(s.slice(1))}</option>)}
          </select>
        </label>
      </ListaLateral>
      <div className="painel">
        {!fogo && (
          <div className="convite">
            <h1>Escolha um pneu</h1>
            <p>Digite o número de fogo ou toque em um pneu da lista para ver onde ele está e por onde passou.</p>
          </div>
        )}
        {fogo && !dados && !erro && <div className="esqueleto" role="status">Carregando {fogo}…</div>}
        {erro && (
          <div className="aviso-erro" role="alert">
            <p>{erro}</p>
            <button type="button" onClick={recarregar}>Tentar de novo</button>
          </div>
        )}
        {dados && <Pneu key={fogo} {...{ dados, recarregar, pneus }} {...resto} />}
      </div>
    </div>
  );
}

function Pneu({ dados, recarregar, pneus, veiculos, podeLancar, onMudou, onVerVeiculo, onMontar }) {
  const [alterando, setAlterando] = useState(false);
  const [aviso, setAviso] = useState("");
  const { pneu, historico } = dados;
  const montagem = historico.find((h) => h.status_movimento === "ABERTO");
  const veiculo = montagem && veiculos.find((v) => v.placa === montagem.placa);
  // O servidor só soma montagens encerradas; aqui entra também a que está em andamento.
  const andamento = veiculo ? Math.max(0, veiculo.km_atual - montagem.km_entrada) : 0;
  const custo = (pneu.valor_compra || 0) + (pneu.custos_adicionais || 0);

  async function concluir(mensagem) {
    await Promise.all([recarregar(), onMudou()]);
    setAlterando(false);
    setAviso(mensagem);
  }

  return (
    <>
      <header className="cabecalho">
        <h1 className="fogo">{pneu.fogo}</h1>
        <dl>
          <div><dt>Pneu</dt><dd>{nomePneu(pneu)}</dd></div>
          <div><dt>Medida</dt><dd>{pneu.medida || "-"}</dd></div>
          <div><dt>Status</dt><dd>{minusculo(pneu.status)}</dd></div>
          <div><dt>KM total</dt><dd>{km(pneu.km_total + andamento)}</dd></div>
          {custo > 0 && <div><dt>Custo total</dt><dd>{reais(custo)}</dd></div>}
        </dl>
      </header>

      <section className="bloco">
        {aviso && <p className="aviso-ok" role="status">{aviso}</p>}
        {montagem ? (
          <>
            <p>
              Montado no veículo <b>{montagem.placa}</b>, posição {nomePosicao(montagem.posicao)}, desde{" "}
              {dia(montagem.data_entrada)}. Rodou {km(andamento)} km nessa posição.
            </p>
            <div className="botoes">
              <button type="button" onClick={() => onVerVeiculo(montagem.placa, montagem.posicao)}>
                {podeLancar ? `Dar saída ou trocar no ${montagem.placa}` : `Ver o ${montagem.placa}`}
              </button>
            </div>
          </>
        ) : pneu.status === "DESCARTADO" ? (
          <p>Pneu descartado: não pode voltar a rodar nem mudar de status.</p>
        ) : alterando ? (
          <FormStatus cadastro={acharPneu(pneus, pneu.fogo) || pneu} concluir={concluir} cancelar={() => setAlterando(false)} />
        ) : (
          <>
            <p>Fora de veículo, em {minusculo(pneu.status)}.{pneu.observacao ? ` Última observação: ${pneu.observacao}.` : ""}</p>
            {podeLancar && (
              <div className="botoes">
                {pneu.status === "ESTOQUE" && <button type="button" onClick={() => onMontar(pneu.fogo)}>Montar em veículo</button>}
                <button type="button" className="secundario" onClick={() => { setAviso(""); setAlterando(true); }}>Alterar status</button>
              </div>
            )}
          </>
        )}
      </section>

      <h2>Histórico</h2>
      {historico.length === 0 ? <p className="vazio">Este pneu ainda não teve movimentação.</p> : (
        <div className="rolagem">
          <table>
            <thead>
              <tr><th>Onde</th><th>Entrada</th><th>Saída</th><th className="num">KM rodado</th><th>Destino e observação</th></tr>
            </thead>
            <tbody>
              {historico.map((h) => (
                <tr key={h.id}>
                  <td>
                    {h.placa
                      ? <><button type="button" className="ligacao" onClick={() => onVerVeiculo(h.placa)}>{h.placa}</button> {nomePosicao(h.posicao)}</>
                      : <span className="capital">{minusculo(h.status_movimento)}</span>}
                  </td>
                  <td>{dia(h.data_entrada)}{h.placa && <small>{km(h.km_entrada)} km</small>}</td>
                  <td>{dia(h.data_saida)}{h.km_saida != null && <small>{km(h.km_saida)} km</small>}</td>
                  <td className="num">{h.km_rodado != null ? km(h.km_rodado) : "-"}</td>
                  <td>{[h.placa && h.status_movimento !== "ABERTO" && minusculo(h.destino), h.observacao?.replace(/^\s*\|\s*/, "")].filter(Boolean).join(", ") || "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
