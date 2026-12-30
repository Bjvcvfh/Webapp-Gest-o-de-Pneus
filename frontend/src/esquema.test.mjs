import test from "node:test";
import assert from "node:assert/strict";
import { montarEsquema } from "./esquema.js";

test("tipos da frota têm a quantidade certa de posições", () => {
  const total = { "CARRETA 2 EIXOS": 8, "CARRETA 3 EIXOS": 12, "CARRETA 4 EIXOS": 16, "CAVALO 4X2": 6, "CAVALO 6X2": 10, "CAVALO 6X4": 10, "TRUCK 4X2": 6, "TRUCK 6X2": 10, "TRUCK 8X2": 12 };
  for (const [tipo, n] of Object.entries(total)) assert.equal(montarEsquema(tipo, []).previstas.length, n, tipo);
});

test("vaga, estepe e posição fora do esquema", () => {
  const e = montarEsquema("CAVALO 4X2", ["DD", "DE", "TDE", "TDI", "TEE", "1EE", "ESTEPE1"]);
  assert.deepEqual(e.vagas, ["TEI"]);
  assert.deepEqual(e.extras, ["1EE"]);
  assert.deepEqual(e.estepes, ["ESTEPE1"]);
});

test("tipo desconhecido não esconde pneus", () => {
  assert.deepEqual(montarEsquema("", ["DD"]).extras, ["DD"]);
});
