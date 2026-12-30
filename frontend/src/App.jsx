import { useEffect, useState } from "react";
import "./App.css";
import { CadastroPneus, CadastroUsuarios, CadastroVeiculos } from "./TelaCadastros.jsx";
import TelaLancamentos from "./TelaLancamentos.jsx";
import TelaPneu from "./TelaPneu.jsx";
import TelaRelatorios from "./TelaRelatorios.jsx";
import TelaResumo from "./TelaResumo.jsx";
import TelaVeiculo from "./TelaVeiculo.jsx";
import { chamar, useEnvio } from "./util.js";

// Menu: cada grupo abre na primeira tela que o perfil pode acessar.
const MENU = [
  ["Veículo", [["consultaVeiculo", "Veículo"]]],
  ["Pneu", [["consultaPneu", "Pneu"]]],
  ["Lançamentos", [["lancamento", "Montar pneu"], ["saidaPneu", "Saída"], ["rodizio", "Rodízio"], ["alterarStatus", "Status"]]],
  ["Resumo", [["dashboard", "Resumo"]]],
  ["Relatórios", [["relatorios", "Relatórios"]]],
  ["Cadastros", [["pneus", "Pneus"], ["veiculos", "Veículos"], ["usuarios", "Usuários"]]],
];

const CONSULTAS = ["dashboard", "consultaPneu", "consultaVeiculo", "relatorios"];
const LANCAMENTOS = ["lancamento", "saidaPneu", "alterarStatus", "rodizio"];
const PERMISSOES = {
  ADM: [...CONSULTAS, ...LANCAMENTOS, "pneus", "veiculos", "usuarios"],
  UTILIZADOR: [...CONSULTAS, ...LANCAMENTOS],
  GESTAO: CONSULTAS,
};

export default function App() {
  const [usuario, setUsuario] = useState(() => JSON.parse(localStorage.getItem("usuarioLogado") || "null"));

  function entrar({ usuario: nome, perfil }) {
    localStorage.setItem("usuarioLogado", JSON.stringify({ usuario: nome, perfil }));
    setUsuario({ usuario: nome, perfil });
  }
  function sair() {
    localStorage.removeItem("usuarioLogado");
    setUsuario(null);
  }

  return usuario ? <Sistema usuario={usuario} sair={sair} /> : <Login entrar={entrar} />;
}

function Login({ entrar }) {
  const { erro, enviando, aoEnviar } = useEnvio(async (c) => entrar(await chamar("/login", c)));
  return (
    <main className="login-page">
      <form onSubmit={aoEnviar} className="login-card">
        <img src="/logo.png" alt="Transvarzea" />
        <h1>Controle de Pneus</h1>
        <label>Usuário<input name="usuario" autoComplete="username" autoCapitalize="none" required /></label>
        <label>Senha<input name="senha" type="password" autoComplete="current-password" required /></label>
        {erro && <p className="erro" role="alert">{erro}</p>}
        <button type="submit" disabled={enviando}>{enviando ? "Entrando…" : "Entrar"}</button>
      </form>
    </main>
  );
}

const lerListas = () =>
  Promise.all([chamar("/pneus"), chamar("/veiculos")]).then(
    ([pneus, veiculos]) => ({ pneus, veiculos }),
    (e) => ({ erro: e.message })
  );

function Sistema({ usuario, sair }) {
  const [tela, setTela] = useState("consultaVeiculo");
  const [listas, setListas] = useState({ pneus: [], veiculos: [] });
  // Item aberto em cada consulta: continua lá quando a pessoa troca de tela e volta.
  const [veiculo, setVeiculo] = useState({ placa: "", posicao: "" });
  const [fogo, setFogo] = useState("");
  const [filtro, setFiltro] = useState("");
  const [separado, setSeparado] = useState("");

  // Se a atualização falhar, mantém a lista anterior e avisa.
  const atualizar = (novas) => setListas((antigas) => ({ ...antigas, erro: "", ...novas }));
  const recarregar = () => lerListas().then(atualizar);
  useEffect(() => { lerListas().then(atualizar); }, []);

  const permitidas = PERMISSOES[usuario.perfil] || [];
  const pode = (id) => permitidas.includes(id);
  const grupos = MENU.map(([nome, telas]) => [nome, telas.filter(([id]) => pode(id))]).filter(([, telas]) => telas.length);
  const grupoAtual = grupos.find(([, telas]) => telas.some(([id]) => id === tela))?.[1];

  function ir(id) {
    setSeparado("");
    setTela(id);
    window.scrollTo(0, 0);
  }

  const { pneus, veiculos } = listas;
  const comum = { pneus, veiculos, onMudou: recarregar, podeLancar: pode("lancamento") };

  return (
    <div className="app">
      <header className="barra">
        <strong>Controle de Pneus</strong>
        <nav aria-label="Principal">
          {grupos.map(([nome, telas]) => (
            <button key={nome} type="button" aria-current={grupoAtual === telas ? "page" : undefined} onClick={() => ir(telas[0][0])}>
              {nome}
            </button>
          ))}
        </nav>
        <div className="sessao">
          <span>{usuario.usuario}</span>
          <button type="button" onClick={sair}>Sair</button>
        </div>
      </header>
      {grupoAtual?.length > 1 && (
        <nav className="subtelas" aria-label="Telas do grupo">
          {grupoAtual.map(([id, nome]) => (
            <button key={id} type="button" aria-current={tela === id ? "page" : undefined} onClick={() => ir(id)}>{nome}</button>
          ))}
        </nav>
      )}
      {listas.erro && (
        <div className="faixa-erro" role="alert">
          {listas.erro} <button type="button" className="secundario" onClick={recarregar}>Atualizar listas</button>
        </div>
      )}

      <main className="conteudo">
        {!pode(tela) && <section className="pagina"><h1>Seu perfil não tem telas liberadas</h1><p>Peça a um ADM para revisar o seu perfil.</p></section>}
        {tela === "consultaVeiculo" && pode(tela) && (
          <TelaVeiculo
            {...comum}
            estoque={pneus}
            placa={veiculo.placa}
            posicaoInicial={veiculo.posicao}
            abrir={(placa) => setVeiculo({ placa, posicao: "" })}
            onVerPneu={(f) => { setFogo(String(f)); ir("consultaPneu"); }}
          />
        )}
        {tela === "consultaPneu" && pode(tela) && (
          <TelaPneu
            {...comum}
            {...{ fogo, filtro, setFiltro }}
            abrir={setFogo}
            onVerVeiculo={(placa, posicao = "") => { setVeiculo({ placa, posicao }); ir("consultaVeiculo"); }}
            onMontar={(f) => { ir("lancamento"); setSeparado(String(f)); }}
          />
        )}
        {LANCAMENTOS.includes(tela) && pode(tela) && <TelaLancamentos key={tela} modo={tela} fogoInicial={separado} {...comum} />}
        {tela === "dashboard" && pode(tela) && (
          <TelaResumo {...comum} onVerStatus={(s) => { setFiltro(s); setFogo(""); ir("consultaPneu"); }} />
        )}
        {tela === "relatorios" && pode(tela) && <TelaRelatorios />}
        {tela === "pneus" && pode(tela) && <CadastroPneus {...comum} />}
        {tela === "veiculos" && pode(tela) && <CadastroVeiculos {...comum} />}
        {tela === "usuarios" && pode(tela) && <CadastroUsuarios />}
      </main>
    </div>
  );
}
