---
name: Controle de Pneus
description: Sistema de operação da frota com a linguagem da placa Mercosul
colors:
  azul: "#0b3fa8"
  azul-escuro: "#082f80"
  azul-claro: "#e9eef8"
  linha: "#c3cfe8"
  tinta: "#111a30"
  tinta-2: "#45526f"
  branco: "#ffffff"
  vaga: "#ffe9a6"
  vaga-tinta: "#5c4300"
  erro: "#a3161f"
  ok: "#dff3e4"
  ok-tinta: "#14532d"
typography:
  display:
    fontFamily: "Archivo Narrow, Archivo, sans-serif"
    fontSize: "78px"
    fontWeight: 700
    lineHeight: 1.12
  headline:
    fontFamily: "Archivo, sans-serif"
    fontSize: "28px"
    lineHeight: 1.15
  title:
    fontFamily: "Archivo, sans-serif"
    fontSize: "20px"
    lineHeight: 1.15
  body:
    fontFamily: "Archivo, sans-serif"
    fontSize: "16px"
    fontWeight: 500
    lineHeight: 1.4
rounded:
  controle: "7px"
  painel: "12px"
components:
  button-primary:
    backgroundColor: "{colors.azul}"
    textColor: "{colors.branco}"
    rounded: "{rounded.controle}"
    height: "46px"
  button-primary-hover:
    backgroundColor: "{colors.azul-escuro}"
  button-secondary:
    backgroundColor: "{colors.branco}"
    textColor: "{colors.azul}"
    rounded: "{rounded.controle}"
---

# Design System: Controle de Pneus

## Overview

**Creative North Star: "Placa Mercosul"**

Azul de faixa, branco estampado, contorno escuro grosso e números condensados. A pessoa procura uma placa ou um número de fogo, então são eles que aparecem maiores.

## Colors

- **Azul** (#0b3fa8): barra do menu, ação principal e item selecionado.
- **Amarelo de vaga** (#ffe9a6): só para posição vazia nos eixos.
- **Verde** (#dff3e4): só para confirmar um registro.
- **Vermelho** (#a3161f): só para erro.

Os valores ficam no `:root` de `frontend/src/App.css`.

## Typography

Archivo no texto e nos controles. Archivo Narrow em placa, fogo e números de destaque. As fontes são locais, em `frontend/src/assets/fonts`, e funcionam sem internet.

## Layout

- Consultas: lista à esquerda (250px) e item à direita.
- Abaixo de 1240px, a tabela de pneus desce para baixo do desenho.
- Abaixo de 860px, tudo vira uma coluna e a lista some quando há um item aberto.

## Elevation & Depth

Sem sombras de elevação. Painel branco sobre fundo azul-claro. O anel verde marca só a posição que acabou de mudar.

## Shapes

Raio de 7px em controles e 12px em painéis. Contorno de 3px no pneu e 4px na placa.

## Components

- **Placa:** faixa azul no topo. Só o veículo usa esse formato.
- **Número de fogo:** moldura escura, sem faixa azul, para não parecer placa.
- **Pneu:** fogo em cima, posição embaixo. Selecionado fica azul cheio.
- **Vaga:** amarela, com contorno tracejado.
- **Sem estepe:** tracejado neutro, porque não é alerta.
- **Campos:** nome visível acima e erro escrito junto do botão.

## Do's and Don'ts

### Do:

- **Do** desenhar o veículo com a frente à esquerda e o lado direito em cima.
- **Do** manter controles com pelo menos 44px de altura.
- **Do** mostrar os dados do pneu antes do botão de registrar.

### Don't:

- **Don't** usar amarelo para outra coisa além de vaga.
- **Don't** usar `alert()`: avisos e erros ficam na própria tela.
- **Don't** pôr texto de exemplo no lugar do nome do campo.
