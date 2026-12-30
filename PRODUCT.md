# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- Escritório da frota: lança e consulta no PC, com tela grande e teclado.
- Borracharia e pátio: consulta e lança em celular ou tablet, perto do veículo.
- Três perfis de acesso: ADM (tudo), UTILIZADOR (lançamentos, consultas e relatórios), GESTAO (consultas e relatórios).

## Product Purpose

Controle dos pneus da frota da Transvarzea: onde cada pneu está, em qual veículo e posição, quanto rodou e para onde foi.
Sucesso é consultar um veículo e registrar montagem ou saída de pneu mais rápido do que hoje.

## Positioning

Cada pneu tem um número de fogo e um histórico completo por placa, posição e KM.

## Operating Context

- Tarefas prioritárias: consultar veículo pela placa; lançar pneu e dar saída.
- Fluxo do pneu: estoque, em uso, saída para estoque, recapagem, conserto, garantia ou descarte.
- Roda na porta 5173, na rede interna.

## Capabilities and Constraints

- React + Vite no frontend; FastAPI + SQLite no backend.
- Funções existentes: cadastro de pneus (com importação CSV), cadastro de veículos, lançamento, saída, alteração de status, rodízio, troca de posição, consulta por fogo, consulta por placa, relatórios em Excel, usuários.
- Termos: número de fogo, placa, posição, KM de entrada, KM de saída, recapagem, rodízio, estepe.
- Posições: DD, DE, 2DD, 2DE, TDE, TDI, TEI, TEE, 1DE a 4EE, ESTEPE1, ESTEPE2.
- Tipos de veículo na base: cavalo 4X2, 6X2 e 6X4; truck 4X2, 6X2 e 8X2; carreta de 2, 3 e 4 eixos.
- Campos e regras novas: propor antes de criar.

## Brand Commitments

- Nome: Controle de Pneus. Empresa: Transvarzea.
- Logo: `frontend/public/logo.png`.
- Interface em português do Brasil.

## Evidence on Hand

- Não inventar números, custos ou indicadores.

## Product Principles

- Placa e número de fogo são os pontos de partida de quase toda tarefa.
- Consulta e lançamento devem funcionar no PC e no celular.
- Dados do pneu e do veículo aparecem antes de confirmar um lançamento.
- Mudanças são testadas em uma cópia, com banco próprio, antes de publicar.
