import { useRef, useState } from "react";
import { montarEsquema } from "./esquema.js";
import { FormMontar, FormMover, FormSaida, FormStatus } from "./Movimentos.jsx";
import { acharPneu, chamar, dia, km, minusculo, nomePneu, nomePosicao, useEnvio } from "./util.js";

const MODOS = {
  lancamento: { titulo: "Montar pneu em veículo", campo: "Placa do veículo", botao: "Ver vagas" },
  saidaPneu: { titulo: "Saída de pneu", campo: "Número de fogo", botao: "Buscar pneu" },
  rodizio: { titulo: "Rodízio e troca de posição", campo: "Número de fogo", botao: "Buscar pneu" },
  alterarStatus: { titulo: "Alterar status de pneu fora de veículo", campo: "Número de fogo", botao: "Buscar pneu" },
};

/** Lançamento em sequência: registra, limpa e volta o cursor para o próximo número. */
export default function TelaLancamentos({ modo, pneus, veiculos, fogoInicial, onMudou }) {
  const { titulo, campo, botao } = MODOS[modo];
  const [alvo, setAlvo] = useState(null);
  const [posicao, setPosicao] = useState("");
  const [destino, setDestino] = useState("");
  const [aviso, setAviso] = useState("");
  const [fogo, setFogo] = useState(fogoInicial);
  const busca = useRef(null);
  const montar = modo === "lancamento";

  const { erro, enviando, aoEnviar } = useEnvio(async (c) => {
    const valor = c.alvo.trim().toUpperCase();
    setAlvo(null);
    setAviso("");
    setPosicao("");
    setDestino("");
    if (montar) {
      setAlvo(await chamar(`/consulta-veiculo/${encodeURIComponent(valor)}`));
      return;
    }
    const cadastro = acharPneu(pneus, valor);
    if (!cadastro) throw new Error(`Não existe pneu com o fogo ${valor}. Confira o número.`);
    if (modo === "alterarStatus") {
      if (cadastro.status === "EM USO") throw new Error(`O pneu ${cadastro.fogo} está montado. Registre a saída primeiro.`);
      if (cadastro.status === "DESCARTADO") throw new Error(`O pneu ${cadastro.fogo} está descartado e não muda mais de status.`);
      setAlvo({ cadastro });
      return;
    }
    const { historico } = await chamar(`/consulta-pneu/${encodeURIComponent(cadastro.fogo)}`);
    const aberta = historico.find((h) => h.status_movimento === "ABERTO");
    if (!aberta) throw new Error(`O pneu ${cadastro.fogo} não está montado. Status: ${minusculo(cadastro.status)}.`);
    setAlvo(await chamar(`/consulta-veiculo/${encodeURIComponent(aberta.placa)}`));
    setPosicao(aberta.posicao);
  });

  async function concluir(mensagem) {
    if (montar) {
      // Fica no mesmo veículo para montar o próximo pneu.
      const [novo] = await Promise.all([chamar(`/consulta-veiculo/${encodeURIComponent(alvo.veiculo.placa)}`).catch(() => null), onMudou()]);
      setAlvo(novo);
      setFogo("");
    } else {
      await onMudou();
      setAlvo(null);
      busca.current.value = "";
      busca.current.focus();
    }
    setPosicao("");
    setAviso(montar ? `${mensagem} Veículo ${alvo.veiculo.placa}.` : mensagem);
  }

  const veiculo = alvo?.veiculo;
  const montados = Object.fromEntries((alvo?.pneus || []).map((p) => [String(p.posicao).toUpperCase(), p]));
  const esquema = montarEsquema(veiculo?.tipo, Object.keys(montados));
  const posicoes = [...new Set([...esquema.previstas, "ESTEPE1", "ESTEPE2", ...Object.keys(montados)])];
  const vagas = posicoes.filter((p) => !montados[p]);
  const pneu = montados[posicao];
  const opcoes = montar
    ? veiculos.map((v) => [v.placa, [minusculo(v.tipo), v.modelo].filter(Boolean).join(", ")])
    : pneus.filter((p) => (modo === "alterarStatus" ? !["EM USO", "DESCARTADO"].includes(p.status) : p.status === "EM USO"))
        .map((p) => [p.fogo, `${nomePneu(p)}, ${minusculo(p.status)}`]);

  return (
    <section className="pagina estreita">
      <h1>{titulo}</h1>
      {montar && fogo && !alvo && <p>Pneu {fogo} separado. Informe em qual veículo ele vai.</p>}
      <form className="bloco busca-linha" onSubmit={aoEnviar}>
        <label>
          {campo}
          <input ref={busca} name="alvo" list="alvos" autoComplete="off" autoCapitalize="characters" autoFocus required />
        </label>
        <button type="submit" disabled={enviando}>{enviando ? "Buscando…" : botao}</button>
        <datalist id="alvos">{opcoes.map(([v, texto]) => <option key={v} value={v}>{texto}</option>)}</datalist>
        {erro && <p className="erro" role="alert">{erro}</p>}
      </form>
      {aviso && <p className="aviso-ok" role="status">{aviso}</p>}

      {alvo && (
        <div className="bloco">
          {montar && (
            <>
              <h2>{veiculo.placa}, {minusculo(veiculo.tipo)}</h2>
              <p>
                {esquema.vagas.length
                  ? `${esquema.vagas.length} ${esquema.vagas.length === 1 ? "vaga" : "vagas"} nos eixos.`
                  : "Nenhuma vaga nos eixos."}{" "}
                Escolha a posição:
              </p>
              <div className="vagas">
                {vagas.map((p) => (
                  <button
                    key={p}
                    type="button"
                    className={`pneu ${p.startsWith("ESTEPE") ? "sem-estepe" : "vaga"} ${p === posicao ? "selecionado" : ""}`}
                    aria-pressed={p === posicao}
                    onClick={() => { setPosicao(p); setAviso(""); }}
                  >
                    {nomePosicao(p)}
                  </button>
                ))}
              </div>
              {posicao && <FormMontar key={posicao} {...{ veiculo, posicao, concluir }} estoque={pneus} fogoInicial={fogo} />}
            </>
          )}
          {pneu && (
            <>
              <h2>Pneu {pneu.fogo}</h2>
              <p>
                {nomePneu(pneu)}, {pneu.medida}. No veículo {veiculo.placa}, posição {nomePosicao(posicao)}, desde{" "}
                {dia(pneu.data_entrada)}, com {km(pneu.km_entrada)} km.
              </p>
              {modo === "saidaPneu" && <FormSaida key={pneu.fogo} {...{ veiculo, pneu, posicao, concluir }} estoque={pneus} />}
              {modo === "rodizio" && (
                <FormMover
                  key={pneu.fogo}
                  {...{ veiculo, pneu, posicao, concluir, destino, setDestino, montados }}
                  opcoes={posicoes.filter((p) => p !== posicao)}
                />
              )}
            </>
          )}
          {alvo.cadastro && (
            <>
              <h2>Pneu {alvo.cadastro.fogo}</h2>
              <p>{nomePneu(alvo.cadastro)}, {alvo.cadastro.medida}. Hoje em {minusculo(alvo.cadastro.status)}.</p>
              <FormStatus key={alvo.cadastro.fogo} cadastro={alvo.cadastro} concluir={concluir} />
            </>
          )}
        </div>
      )}
    </section>
  );
}
