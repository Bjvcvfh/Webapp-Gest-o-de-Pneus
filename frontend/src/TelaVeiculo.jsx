import { useRef, useState } from "react";
import { montarEsquema } from "./esquema.js";
import ListaLateral from "./ListaLateral.jsx";
import { FormMontar, FormMover, FormSaida } from "./Movimentos.jsx";
import { dia, km, minusculo, nomePneu, nomePosicao, useConsulta } from "./util.js";

export default function TelaVeiculo({ placa, abrir, veiculos, ...resto }) {
  const [termo, setTermo] = useState("");
  const { dados, erro, recarregar } = useConsulta(placa && `/consulta-veiculo/${encodeURIComponent(placa)}`);

  const itens = veiculos
    .filter((v) => `${v.placa} ${v.modelo || ""}`.toUpperCase().includes(termo.trim().toUpperCase()))
    .map((v) => ({ chave: v.placa, linha: [minusculo(v.tipo), v.modelo].filter(Boolean).join(", ") }));

  return (
    <div className={`tela-lista ${placa ? "com-item" : ""}`}>
      <ListaLateral
        rotulo="Placa ou modelo"
        exemplo="Ex.: FEI2I45"
        {...{ termo, setTermo, itens }}
        atual={placa}
        abrir={(p) => { setTermo(""); abrir(p); }}
      />
      <div className="painel">
        {!placa && (
          <div className="convite">
            <h1>Escolha um veículo</h1>
            <p>Digite a placa ou toque em um veículo da lista para ver os pneus montados e as vagas.</p>
          </div>
        )}
        {placa && !dados && !erro && <div className="esqueleto" role="status">Carregando {placa}…</div>}
        {erro && (
          <div className="aviso-erro" role="alert">
            <p>{erro}</p>
            <button type="button" onClick={recarregar}>Tentar de novo</button>
          </div>
        )}
        {dados && <Veiculo key={placa} {...{ dados, recarregar }} {...resto} />}
      </div>
    </div>
  );
}

function Veiculo({ dados, recarregar, posicaoInicial, podeLancar, onMudou, onVerPneu, estoque }) {
  const [selecionada, setSelecionada] = useState(posicaoInicial || "");
  const [acao, setAcao] = useState("");
  const [destino, setDestino] = useState("");
  const [aviso, setAviso] = useState("");
  const [mudou, setMudou] = useState([]);
  const painel = useRef(null);
  const { veiculo } = dados;
  const montados = Object.fromEntries(dados.pneus.map((p) => [String(p.posicao).toUpperCase(), p]));
  const esquema = montarEsquema(veiculo.tipo, Object.keys(montados));
  const rodando = esquema.previstas.length - esquema.vagas.length;
  const linhas = [...esquema.previstas, ...esquema.extras, ...esquema.estepes];
  const pneu = montados[selecionada];
  const rodou = (p) => (veiculo.km_atual >= p.km_entrada ? km(veiculo.km_atual - p.km_entrada) : "-");

  function escolherPosicao(posicao) {
    if (acao === "mover" && posicao !== selecionada) {
      setDestino(posicao);
      return;
    }
    setSelecionada(posicao);
    setAcao("");
    setDestino("");
    setAviso("");
    setMudou([]);
    // No celular o painel fica abaixo do desenho.
    requestAnimationFrame(() => painel.current?.scrollIntoView({ block: "nearest" }));
  }

  async function concluir(mensagem, posicoes, proxima) {
    await Promise.all([recarregar(), onMudou()]);
    setAviso(mensagem);
    setMudou(posicoes);
    setSelecionada(proxima);
    setAcao("");
    setDestino("");
  }

  const posicao = (p, estilo) => {
    const atual = montados[p];
    const classes = [
      "pneu",
      atual ? "" : p.startsWith("ESTEPE") ? "sem-estepe" : "vaga",
      p === selecionada ? "selecionado" : "",
      p === destino ? "destino" : "",
      mudou.includes(p) ? "mudou" : "",
    ].join(" ");
    return (
      <button
        key={p}
        type="button"
        className={classes}
        style={estilo}
        aria-pressed={p === selecionada}
        aria-label={`${nomePosicao(p)}: ${atual ? `pneu ${atual.fogo}` : "sem pneu"}`}
        onClick={() => escolherPosicao(p)}
      >
        <b>{atual ? atual.fogo : p.startsWith("ESTEPE") ? "sem" : "vaga"}</b>
        <span>{nomePosicao(p)}</span>
      </button>
    );
  };

  const formulario = { veiculo, pneu, posicao: selecionada, concluir, cancelar: () => setAcao("") };

  return (
    <>
      <header className="cabecalho">
        <h1 className="placa">{veiculo.placa}</h1>
        <dl>
          <div><dt>Tipo</dt><dd>{minusculo(veiculo.tipo) || "sem tipo"}</dd></div>
          <div><dt>Modelo</dt><dd>{veiculo.modelo || "-"}</dd></div>
          <div><dt>KM atual</dt><dd>{km(veiculo.km_atual || 0)}</dd></div>
          {esquema.previstas.length > 0 && (
            <div><dt>Montados</dt><dd>{rodando} de {esquema.previstas.length}</dd></div>
          )}
        </dl>
      </header>

      <div className="corpo-veiculo">
        <section className="desenho" aria-label="Pneus por posição">
          {aviso && <p className="aviso-ok" role="status">{aviso}</p>}

          {esquema.eixos.length > 0 && (
            <>
              <p className="orientacao"><span>Frente à esquerda</span><span>Lado direito em cima</span></p>
              <div className="eixos" style={{ "--eixos": esquema.eixos.length }}>
                <div className="chassi" />
                {esquema.eixos.map((e, coluna) =>
                  e.posicoes.map(
                    (p, i) => p && posicao(p, { gridColumn: coluna + 1, gridRow: i < 2 ? i + 1 : i + 2 })
                  )
                )}
                {esquema.eixos.map((e, coluna) => (
                  <span key={e.titulo} className="nome-eixo" style={{ gridColumn: coluna + 1 }}>{e.titulo}</span>
                ))}
              </div>
            </>
          )}
          <div className="fora-do-eixo">
            {esquema.estepes.map((p) => posicao(p))}
            {esquema.extras.map((p) => posicao(p))}
          </div>
          {esquema.extras.length > 0 && (
            <p className="nota">
              {esquema.extras.map(nomePosicao).join(", ")}: posição que não existe no tipo cadastrado deste veículo.
              Confira o tipo ou o lançamento.
            </p>
          )}

          <div className="acoes" ref={painel}>
            {!selecionada && <p>Toque em uma posição para ver o pneu{podeLancar ? " ou montar em uma vaga" : ""}.</p>}

            {pneu && (
              <div className="resumo-pneu">
                <h2>Pneu {pneu.fogo}</h2>
                <p>
                  {nomePneu(pneu)}, {pneu.medida || "sem medida"}. Na posição {nomePosicao(selecionada)} desde{" "}
                  {dia(pneu.data_entrada)}, com {km(pneu.km_entrada)} km.
                </p>
              </div>
            )}

            {pneu && !acao && (
              <div className="botoes">
                {podeLancar && <button type="button" onClick={() => setAcao("saida")}>Dar saída do {pneu.fogo}</button>}
                {podeLancar && <button type="button" className="secundario" onClick={() => setAcao("mover")}>Trocar posição</button>}
                <button type="button" className="secundario" onClick={() => onVerPneu(pneu.fogo)}>Ver histórico</button>
              </div>
            )}

            {selecionada && !pneu && (podeLancar
              ? <FormMontar key={selecionada} {...formulario} estoque={estoque} />
              : <p>Posição {nomePosicao(selecionada)} está vaga.</p>)}
            {pneu && acao === "saida" && <FormSaida key={pneu.fogo} {...formulario} estoque={estoque} />}
            {pneu && acao === "mover" && (
              <FormMover
                key={pneu.fogo}
                {...formulario}
                {...{ destino, setDestino, montados }}
                opcoes={[...new Set([...esquema.previstas, ...esquema.estepes, ...esquema.extras])].filter((p) => p !== selecionada)}
              />
            )}
          </div>
        </section>

        <div className="tabela-pneus">
          <table>
            <thead>
              <tr><th>Posição</th><th>Fogo</th><th>Pneu</th><th className="num">KM rodado</th></tr>
            </thead>
            <tbody>
              {linhas.map((p) => {
                const atual = montados[p];
                return (
                  <tr
                    key={p}
                    className={`${p === selecionada ? "selecionado" : ""} ${atual || p.startsWith("ESTEPE") ? "" : "vaga"}`}
                    onClick={() => escolherPosicao(p)}
                  >
                    <td>{nomePosicao(p)}</td>
                    <td><b>{atual ? atual.fogo : p.startsWith("ESTEPE") ? "Sem" : "Vaga"}</b></td>
                    <td>{atual ? nomePneu(atual) : ""}</td>
                    <td className="num">{atual ? rodou(atual) : ""}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}
