import { km } from "./util.js";

// Cabe a frota inteira; só a lista de pneus passa disso.
const LIMITE = 300;

/** Busca + lista. Itens: { chave, linha }. No celular, some quando há um item aberto. */
export default function ListaLateral({ rotulo, exemplo, termo, setTermo, itens, atual, abrir, children }) {
  const procurado = termo.trim().toUpperCase();
  const mostrados = itens.slice(0, LIMITE);

  function buscar(e) {
    e.preventDefault();
    const exato = itens.find((i) => i.chave.toUpperCase() === procurado);
    if (exato || itens.length === 1) abrir((exato || itens[0]).chave);
  }

  return (
    <div className="lista">
      <form onSubmit={buscar} role="search">
        <label htmlFor="busca">{rotulo}</label>
        <input
          id="busca"
          autoComplete="off"
          autoCapitalize="characters"
          placeholder={exemplo}
          value={termo}
          onChange={(e) => setTermo(e.target.value)}
        />
      </form>
      {children}
      <ul className={procurado ? "buscando" : ""}>
        {mostrados.map((i) => (
          <li key={i.chave}>
            <button type="button" aria-current={i.chave === atual || undefined} onClick={() => abrir(i.chave)}>
              <b>{i.chave}</b>
              <span>{i.linha}</span>
            </button>
          </li>
        ))}
        {itens.length > LIMITE && <li className="vazio">Mais {km(itens.length - LIMITE)}. Digite para filtrar.</li>}
      </ul>
      {procurado && itens.length === 0 && (
        <p className="vazio">Nada encontrado com “{termo.trim()}”. Confira o número.</p>
      )}
    </div>
  );
}
