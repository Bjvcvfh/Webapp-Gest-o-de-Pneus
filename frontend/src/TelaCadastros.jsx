import { useState } from "react";
import { Rodape } from "./Movimentos.jsx";
import { API_URL, chamar, km, minusculo, useConsulta, useEnvio } from "./util.js";

const TIPOS = [
  "CAVALO 4X2", "CAVALO 6X2", "CAVALO 6X4", "TRUCK 4X2", "TRUCK 6X2", "TRUCK 8X2",
  "CARRETA 2 EIXOS", "CARRETA 3 EIXOS", "CARRETA 4 EIXOS",
];
const LIMITE = 100;
const distintos = (lista, campo) => [...new Set(lista.map((i) => i[campo]).filter(Boolean))].sort();

function useCadastro(rota, montar, depois) {
  const [aviso, setAviso] = useState("");
  const envio = useEnvio(async (campos, formulario) => {
    setAviso("");
    const r = await chamar(rota, montar(campos));
    formulario.reset();
    formulario.querySelector("input")?.focus();
    setAviso(depois(campos, r));
  });
  return { ...envio, aviso };
}

function Lista({ titulo, itens, texto, colunas, linha }) {
  const [termo, setTermo] = useState("");
  const achados = itens.filter((i) => texto(i).toUpperCase().includes(termo.trim().toUpperCase()));
  return (
    <>
      <div className="titulo-lista">
        <h2>{titulo}: {km(achados.length)}</h2>
        <label>Filtrar<input value={termo} onChange={(e) => setTermo(e.target.value)} /></label>
      </div>
      <div className="rolagem">
        <table>
          <thead><tr>{colunas.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {achados.slice(0, LIMITE).map((i) => (
              <tr key={i.id}>{linha(i).map((v, n) => <td key={colunas[n]}>{v || "-"}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
      {achados.length > LIMITE && <p className="nota-lista">Mostrando {LIMITE} de {km(achados.length)}. Use o filtro para achar os demais.</p>}
    </>
  );
}

export function CadastroPneus({ pneus, onMudou }) {
  const f = useCadastro("/pneus", (c) => ({ ...c, valor_compra: Number(c.valor_compra || 0) }), (c) => {
    onMudou();
    return `Pneu ${c.fogo.toUpperCase()} cadastrado em estoque.`;
  });
  return (
    <section className="pagina">
      <h1>Cadastro de pneus</h1>
      {f.aviso && <p className="aviso-ok" role="status">{f.aviso}</p>}
      <form className="bloco movimento tres" onSubmit={f.aoEnviar}>
        <label>Número de fogo<input name="fogo" autoComplete="off" required /></label>
        <label>Medida<input name="medida" list="medidas" autoComplete="off" /></label>
        <label>Marca<input name="marca" list="marcas" autoComplete="off" /></label>
        <label>Modelo<input name="modelo" list="modelos" autoComplete="off" /></label>
        <label>Valor de compra em R$<input name="valor_compra" type="number" inputMode="decimal" min="0" step="0.01" /></label>
        <label>Observação<input name="observacao" /></label>
        {[["medidas", "medida"], ["marcas", "marca"], ["modelos", "modelo"]].map(([id, campo]) => (
          <datalist key={id} id={id}>{distintos(pneus, campo).map((v) => <option key={v} value={v} />)}</datalist>
        ))}
        <Rodape erro={f.erro} enviando={f.enviando}>Cadastrar pneu</Rodape>
      </form>
      <ImportarCsv onMudou={onMudou} />
      <Lista
        titulo="Pneus cadastrados"
        itens={pneus}
        texto={(p) => `${p.fogo} ${p.medida} ${p.marca} ${p.modelo} ${p.status}`}
        colunas={["Fogo", "Medida", "Marca", "Modelo", "Status"]}
        linha={(p) => [<b key="fogo">{p.fogo}</b>, p.medida, p.marca, p.modelo, <span key="status" className="capital">{minusculo(p.status)}</span>]}
      />
    </section>
  );
}

function ImportarCsv({ onMudou }) {
  const [resultado, setResultado] = useState(null);
  const { erro, enviando, aoEnviar } = useEnvio(async (_, formulario) => {
    setResultado(null);
    setResultado(await chamar("/importar-pneus-csv", new FormData(formulario)));
    formulario.reset();
    onMudou();
  });
  return (
    <form className="bloco movimento" onSubmit={aoEnviar}>
      <h2>Importar vários pneus por CSV</h2>
      <label>
        Arquivo CSV
        <input name="arquivo" type="file" accept=".csv,text/csv" required />
        <small>Colunas: fogo, medida, marca, modelo, valor_compra e observacao</small>
      </label>
      <div className="modelo-csv"><a className="botao secundario" href={`${API_URL}/modelo-pneus-csv`}>Baixar modelo</a></div>
      {resultado && (
        <div className="resultado" role="status">
          <p className="aviso-ok">{resultado.total_cadastrado} pneus cadastrados, {resultado.total_nao_cadastrado} recusados.</p>
          {resultado.nao_cadastrados.length > 0 && (
            <table>
              <thead><tr><th>Linha</th><th>Fogo</th><th>Motivo da recusa</th></tr></thead>
              <tbody>{resultado.nao_cadastrados.map((i) => <tr key={i.linha}><td>{i.linha}</td><td>{i.fogo || "-"}</td><td>{i.motivo}</td></tr>)}</tbody>
            </table>
          )}
        </div>
      )}
      <Rodape {...{ erro, enviando }}>Importar arquivo</Rodape>
    </form>
  );
}

export function CadastroVeiculos({ veiculos, onMudou }) {
  const f = useCadastro("/veiculos", (c) => ({ ...c, km_atual: Number(c.km_atual || 0) }), (c) => {
    onMudou();
    return `Veículo ${c.placa.toUpperCase()} cadastrado.`;
  });
  return (
    <section className="pagina">
      <h1>Cadastro de veículos</h1>
      {f.aviso && <p className="aviso-ok" role="status">{f.aviso}</p>}
      <form className="bloco movimento" onSubmit={f.aoEnviar}>
        <label>Placa<input name="placa" autoComplete="off" autoCapitalize="characters" required /></label>
        <label>
          Tipo
          <select name="tipo" defaultValue="" required>
            <option value="">Escolha</option>
            {TIPOS.map((t) => <option key={t} value={t}>{t[0] + minusculo(t.slice(1))}</option>)}
          </select>
          <small>Define os eixos no desenho do veículo</small>
        </label>
        <label>Modelo<input name="modelo" list="modelos-veiculo" autoComplete="off" /></label>
        <label>KM atual<input name="km_atual" type="number" inputMode="numeric" min="0" /></label>
        <datalist id="modelos-veiculo">{distintos(veiculos, "modelo").map((v) => <option key={v} value={v} />)}</datalist>
        <Rodape erro={f.erro} enviando={f.enviando}>Cadastrar veículo</Rodape>
      </form>
      <Lista
        titulo="Veículos cadastrados"
        itens={veiculos}
        texto={(v) => `${v.placa} ${v.modelo} ${v.tipo}`}
        colunas={["Placa", "Tipo", "Modelo", "KM atual", "Status"]}
        linha={(v) => [<b key="placa">{v.placa}</b>, <span key="tipo" className="capital">{minusculo(v.tipo)}</span>, v.modelo, km(v.km_atual), <span key="status" className="capital">{minusculo(v.status)}</span>]}
      />
    </section>
  );
}

export function CadastroUsuarios() {
  const { dados: usuarios, erro, recarregar } = useConsulta("/usuarios");
  const f = useCadastro("/usuarios", (c) => c, (c) => {
    recarregar();
    return `Usuário ${c.usuario.toLowerCase()} cadastrado.`;
  });
  return (
    <section className="pagina estreita">
      <h1>Cadastro de usuários</h1>
      {f.aviso && <p className="aviso-ok" role="status">{f.aviso}</p>}
      <form className="bloco movimento" onSubmit={f.aoEnviar}>
        <label>Usuário<input name="usuario" autoComplete="off" autoCapitalize="none" placeholder="Ex.: joao.silva" required /></label>
        <label>Senha<input name="senha" type="password" autoComplete="new-password" required /></label>
        <label>
          Perfil
          <select name="perfil" defaultValue="" required>
            <option value="">Escolha</option>
            <option value="ADM">ADM: acesso total</option>
            <option value="UTILIZADOR">Utilizador: lança e consulta</option>
            <option value="GESTAO">Gestão: só consulta</option>
          </select>
        </label>
        <Rodape erro={f.erro} enviando={f.enviando}>Cadastrar usuário</Rodape>
      </form>
      {erro && <p className="erro" role="alert">{erro}</p>}
      <table>
        <thead><tr><th>Usuário</th><th>Perfil</th><th>Situação</th></tr></thead>
        <tbody>
          {(usuarios || []).map((u) => (
            <tr key={u.id}><td><b>{u.usuario}</b></td><td>{u.perfil}</td><td>{u.ativo ? "Ativo" : "Inativo"}</td></tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
