import { useState } from "react";
import { STATUS, acharPneu, chamar, hojeISO, km, minusculo, nomePneu, nomePosicao, useEnvio } from "./util.js";

const FORNECEDORES = {
  RECAPAGEM: ["Recapadora", ["SANTA CRUZ", "VOLPE", "NILCAP", "FM PNEUS", "COSMAR", "RENOVAR"]],
  CONSERTO: ["Local do conserto", ["INTERNO", "FAM PNEUS", "ALIANCA TRUCK", "RENOVAR"]],
};

function CampoData() {
  return (
    <label>
      Data
      <input name="data" type="date" defaultValue={hojeISO()} max={hojeISO()} required />
    </label>
  );
}

function CampoFornecedor({ destino }) {
  const [rotulo, opcoes] = FORNECEDORES[destino] || [];
  if (!opcoes) return <label>Observação (opcional)<input name="observacao" /></label>;
  return (
    <label>
      {rotulo}
      <select key={destino} name="observacao" defaultValue="" required>
        <option value="">Escolha</option>
        {opcoes.map((o) => <option key={o}>{o}</option>)}
      </select>
    </label>
  );
}

function CamposMovimento({ veiculo, antiga = true }) {
  return (
    <>
      <label>
        KM do veículo
        <input name="km" type="number" inputMode="numeric" min="0" required aria-describedby="km-atual" />
        <small id="km-atual">Atual: {km(veiculo.km_atual || 0)}</small>
      </label>
      <CampoData />
      {antiga && (
        <label className="marcar">
          <input name="antiga" type="checkbox" />
          Movimentação antiga: aceitar KM menor que o atual
        </label>
      )}
    </>
  );
}

export function Rodape({ erro, enviando, cancelar, children }) {
  return (
    <>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <div className="botoes">
        <button type="submit" disabled={enviando}>{enviando ? "Registrando…" : children}</button>
        {cancelar && <button type="button" className="secundario" onClick={cancelar}>Cancelar</button>}
      </div>
    </>
  );
}

export function FormMontar({ veiculo, posicao, concluir, estoque, fogoInicial = "" }) {
  const [fogo, setFogo] = useState(fogoInicial);
  const achado = acharPneu(estoque, fogo);
  const { erro, enviando, aoEnviar } = useEnvio(async (c) => {
    if (!achado) throw new Error(`Não existe pneu com o fogo ${fogo}. Confira o número.`);
    await chamar(`/lancamentos`, {
      pneu_id: achado.id,
      veiculo_id: veiculo.id,
      posicao,
      km_entrada: Number(c.km),
      data_movimento: c.data,
      movimentacao_antiga: Boolean(c.antiga),
      observacao: c.observacao,
    });
    await concluir(`Pneu ${achado.fogo} montado em ${nomePosicao(posicao)}.`, [posicao], posicao);
  });

  return (
    <form className="movimento" onSubmit={aoEnviar}>
      <h2>Montar pneu em {nomePosicao(posicao)}</h2>
      <label>
        Número de fogo
        <input list="pneus-estoque" autoComplete="off" value={fogo} onChange={(e) => setFogo(e.target.value)} required />
        <small>{achado ? `${nomePneu(achado)}, ${achado.medida || "sem medida"}, ${achado.status.toLowerCase()}` : "Só pneus em estoque"}</small>
      </label>
      <datalist id="pneus-estoque">
        {estoque.filter((p) => p.status === "ESTOQUE").map((p) => (
          <option key={p.id} value={p.fogo}>{nomePneu(p)}</option>
        ))}
      </datalist>
      <CamposMovimento veiculo={veiculo} />
      <label>Observação (opcional)<input name="observacao" /></label>
      <Rodape erro={erro} enviando={enviando}>Montar em {nomePosicao(posicao)}</Rodape>
    </form>
  );
}

export function FormSaida({ veiculo, pneu, posicao, concluir, cancelar, estoque }) {
  const [destino, setDestino] = useState("");
  const { erro, enviando, aoEnviar } = useEnvio(async (c) => {
    const cadastro = acharPneu(estoque, pneu.fogo);
    if (!cadastro) throw new Error("A lista de pneus ainda não carregou. Atualize a página.");
    const r = await chamar(`/saida-pneu`, {
      pneu_id: cadastro.id,
      km_saida: Number(c.km),
      destino,
      data_movimento: c.data,
      observacao: c.observacao,
    });
    await concluir(
      `Pneu ${pneu.fogo} saiu de ${nomePosicao(posicao)} com ${km(r.km_rodado)} km rodados. Agora: ${r.novo_status.toLowerCase()}.`,
      [posicao],
      ""
    );
  });

  return (
    <form className="movimento" onSubmit={aoEnviar}>
      <label>
        Destino
        <select value={destino} onChange={(e) => setDestino(e.target.value)} required>
          <option value="">Escolha</option>
          <option value="ESTOQUE">Estoque</option>
          <option value="RECAPAGEM">Recapagem</option>
          <option value="CONSERTO">Conserto</option>
          <option value="GARANTIA">Garantia</option>
          <option value="DESCARTE">Descarte</option>
        </select>
      </label>
      <CampoFornecedor destino={destino} />
      <CamposMovimento veiculo={veiculo} antiga={false} />
      <Rodape {...{ erro, enviando, cancelar }}>Registrar saída do {pneu.fogo}</Rodape>
    </form>
  );
}

export function FormMover({ veiculo, pneu, posicao, concluir, cancelar, destino, setDestino, montados, opcoes }) {
  const outro = montados[destino];
  const { erro, enviando, aoEnviar } = useEnvio(async (c) => {
    const comum = {
      km_movimento: Number(c.km),
      data_movimento: c.data,
      movimentacao_antiga: Boolean(c.antiga),
      observacao: c.observacao,
    };
    if (outro) {
      await chamar(`/rodizio-pneus`, { ...comum, fogo_1: String(pneu.fogo), fogo_2: String(outro.fogo) });
    } else {
      await chamar(`/alterar-posicao-pneu`, { ...comum, fogo: String(pneu.fogo), nova_posicao: destino });
    }
    await concluir(
      outro
        ? `Rodízio feito: ${pneu.fogo} em ${nomePosicao(destino)}, ${outro.fogo} em ${nomePosicao(posicao)}.`
        : `Pneu ${pneu.fogo} passou de ${nomePosicao(posicao)} para ${nomePosicao(destino)}.`,
      [posicao, destino],
      destino
    );
  });

  return (
    <form className="movimento" onSubmit={aoEnviar}>
      <label>
        Nova posição
        <select value={destino} onChange={(e) => setDestino(e.target.value)} required>
          <option value="">Escolha ou toque no desenho</option>
          {opcoes.map((p) => (
            <option key={p} value={p}>
              {nomePosicao(p)} ({montados[p] ? `troca com ${montados[p].fogo}` : "vaga"})
            </option>
          ))}
        </select>
      </label>
      <label>Observação (opcional)<input name="observacao" /></label>
      <CamposMovimento veiculo={veiculo} />
      <Rodape {...{ erro, enviando, cancelar }}>
        {outro ? `Trocar ${pneu.fogo} com ${outro.fogo}` : `Mover o ${pneu.fogo}`}
      </Rodape>
    </form>
  );
}

export function FormStatus({ cadastro, concluir, cancelar }) {
  const [novo, setNovo] = useState("");
  const temCusto = cadastro.status === "RECAPAGEM" || cadastro.status === "CONSERTO";
  const { erro, enviando, aoEnviar } = useEnvio(async (c) => {
    await chamar("/alterar-status-pneu", {
      pneu_id: cadastro.id,
      novo_status: novo,
      data_movimento: c.data,
      observacao: c.observacao,
      custo_adicional: Number(c.custo || 0),
    });
    await concluir(`Pneu ${cadastro.fogo} passou de ${minusculo(cadastro.status)} para ${minusculo(novo)}.`);
  });

  return (
    <form className="movimento" onSubmit={aoEnviar}>
      <label>
        Novo status
        <select value={novo} onChange={(e) => setNovo(e.target.value)} required>
          <option value="">Escolha</option>
          {STATUS.filter((s) => s !== "EM USO" && s !== cadastro.status).map((s) => (
            <option key={s} value={s}>{s[0] + minusculo(s.slice(1))}</option>
          ))}
        </select>
      </label>
      <CampoFornecedor destino={novo} />
      <CampoData />
      {temCusto && (
        <label>
          Custo do serviço em R$ (opcional)
          <input name="custo" type="number" inputMode="decimal" min="0" step="0.01" />
          <small>Sem ponto de milhar: 1055 em vez de 1.055</small>
        </label>
      )}
      <Rodape {...{ erro, enviando, cancelar }}>Alterar status do {cadastro.fogo}</Rodape>
    </form>
  );
}
