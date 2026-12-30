import { useEffect, useState } from "react";

export const API_URL = import.meta.env.DEV ? `${window.location.protocol}//${window.location.hostname}:8000` : "";

// Data local: toISOString() usa UTC e vira o dia às 21h no Brasil.
export const hojeISO = () => new Date().toLocaleDateString("sv-SE");
export const dia = (data) => (data ? String(data).split(" ")[0] : "-");
export const km = (n) => Number(n || 0).toLocaleString("pt-BR");
export const reais = (n) => Number(n || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
export const nomePosicao = (p) => String(p).replace(/^ESTEPE(\d)$/, "Estepe $1");
export const nomePneu = (p) => [p.marca, p.modelo].filter(Boolean).join(" ") || "Sem marca";
export const minusculo = (t) => String(t || "").toLowerCase();

export const STATUS = ["EM USO", "ESTOQUE", "RECAPAGEM", "CONSERTO", "GARANTIA", "DESCARTADO"];

export const acharPneu = (pneus, fogo) =>
  pneus.find((p) => String(p.fogo).toUpperCase() === String(fogo).trim().toUpperCase());

/** GET sem corpo, POST em JSON (ou FormData) com corpo. Erro sempre vira mensagem legível. */
export async function chamar(caminho, corpo) {
  const arquivo = corpo instanceof FormData;
  let resp;
  try {
    resp = await fetch(API_URL + caminho, corpo && {
      method: "POST",
      headers: arquivo ? undefined : { "Content-Type": "application/json" },
      body: arquivo ? corpo : JSON.stringify(corpo),
    });
  } catch {
    throw new Error("Sem conexão com o servidor. Confira a rede e tente de novo.");
  }
  const dados = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    throw new Error(typeof dados.detail === "string" ? dados.detail : "O servidor recusou os dados. Confira os campos.");
  }
  if (dados.erro) throw new Error(dados.erro);
  return dados;
}

const consultar = (caminho) =>
  chamar(caminho).then((dados) => ({ caminho, dados }), (e) => ({ caminho, erro: e.message }));

export function useConsulta(caminho) {
  const [resposta, setResposta] = useState({});
  useEffect(() => {
    if (!caminho) return undefined;
    let vivo = true;
    consultar(caminho).then((r) => vivo && setResposta(r));
    return () => { vivo = false; };
  }, [caminho]);

  const atual = resposta.caminho === caminho ? resposta : {};
  return {
    dados: atual.dados,
    erro: atual.erro,
    async recarregar() {
      const nova = await consultar(caminho);
      // Se a pessoa já abriu outro item, a resposta antiga não entra no lugar.
      setResposta((r) => (r.caminho === caminho ? nova : r));
    },
  };
}

export function useEnvio(enviar) {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  async function aoEnviar(e) {
    e.preventDefault();
    const formulario = e.currentTarget;
    setErro("");
    setEnviando(true);
    try {
      await enviar(Object.fromEntries(new FormData(formulario)), formulario);
    } catch (falha) {
      setErro(falha.message);
    } finally {
      setEnviando(false);
    }
  }
  return { erro, enviando, aoEnviar };
}
