# Manual do Controle de Pneus

Sistema da Transvarzea para saber onde está cada pneu da frota: em qual veículo e posição, quanto rodou e para onde foi.

- **Servidor:** Python, FastAPI e SQLite (`backend/`)
- **Telas:** React e Vite (`frontend/`)
- **Porta:** 5173, na rede interna

## Uso diário

| Tela | Para quê |
|---|---|
| Veículo | Digitar a placa, ver os pneus no desenho e montar, dar saída ou trocar de posição |
| Pneu | Digitar o número de fogo, ver histórico, KM e custo, e alterar o status |
| Lançamentos | Registrar vários pneus em sequência: montagem, saída, rodízio e status |
| Resumo | Quantidade de pneus por status e estoque por medida |
| Relatórios | Baixar planilhas em Excel |
| Cadastros | Pneus (um a um ou por CSV), veículos e usuários |

### Perfis

| Perfil | Acesso |
|---|---|
| ADM | Tudo |
| UTILIZADOR | Consultas, lançamentos e relatórios |
| GESTAO | Consultas e relatórios |

### Posições

`D` é direita e `E` é esquerda. No fim do código, `E` é externo e `I` é interno.

- `DD`, `DE`: dianteiros. `2DD`, `2DE`: segundo eixo dianteiro (8X2).
- `TDE`, `TDI`, `TEI`, `TEE`: tração.
- `1DE` a `4EE`: o número é o eixo.
- `ESTEPE1`, `ESTEPE2`: estepes.

O tipo do veículo define os eixos do desenho (`frontend/src/esquema.js`). A carreta de 2 eixos usa os eixos 2 e 3. Um pneu lançado fora do esquema do tipo aparece à parte, com aviso.

### Regras que o servidor confere

- O KM não pode voltar nem saltar mais de 100 mil km de uma vez. "Movimentação antiga" aceita KM menor que o atual, mas respeita a ordem das datas.
- Uma posição só recebe um pneu, e um pneu só fica em um veículo.
- Só pneu em estoque pode ser montado. Pneu descartado não volta.
- Recapagem e conserto exigem o fornecedor.
- O custo adicional vai de R$ 10 a R$ 1.500, sem ponto de milhar.

## Operação

### Iniciar

Abra `iniciar_controle_pneus.vbs`. Ele liga o servidor, se estiver desligado, e abre o navegador. O computador precisa ficar ligado para os outros acessarem.

### Backup

A tarefa `Backup Controle de Pneus`, no Agendador do Windows, roda todo dia às 17h e chama `Backups/exec/backup_pneus.py`.

- Grava em `Backups/` e mantém os 8 arquivos `pneus_backup_*.db` mais recentes. **Os mais antigos são apagados.**
- Arquivos em subpastas de `Backups/` não são apagados.
- Os backups ficam no mesmo disco do banco. Copie-os para outro lugar de tempos em tempos.

### Restaurar um backup

1. Desligue o servidor.
2. Guarde uma cópia de `backend/data/pneus.db`.
3. Copie o backup escolhido por cima de `backend/data/pneus.db`.
4. Ligue o servidor e confira os últimos lançamentos.

## Desenvolvimento

### Instalar

```powershell
cd backend
python -m venv .venv
.venv\Scripts\python.exe -m pip install -r requirements.txt
.venv\Scripts\python.exe criar_usuarios.py
cd ..\frontend
npm ci
```

### Testar uma mudança

Não teste no banco real. Copie a pasta do projeto, use uma cópia do banco e ligue o servidor em outra porta:

```powershell
.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 5174
```

### Publicar

O servidor entrega o que está em `frontend/dist`.

```powershell
cd frontend
npx eslint src
node --test src/esquema.test.mjs
npm run build
```

Mudança só nas telas vale após recarregar a página (F5). Mudança em `backend/` exige religar o servidor.

### Onde fica cada coisa

| Arquivo | Conteúdo |
|---|---|
| `backend/main.py` | Rotas e regras |
| `backend/database.py` | Conexão e tabelas de pneus, veículos e movimentações |
| `frontend/src/App.jsx` | Login, menu, permissões e carga das listas |
| `frontend/src/Tela*.jsx` | Uma tela por arquivo |
| `frontend/src/Movimentos.jsx` | Formulários de montagem, saída, rodízio e status |
| `frontend/src/esquema.js` | Eixos e posições de cada tipo de veículo |
| `frontend/src/util.js` | Chamadas ao servidor, datas e formatação |
| `PRODUCT.md` e `DESIGN.md` (raiz) | Regras de produto e de visual |

## Limites conhecidos

- Feito para a rede interna. Não exponha a porta na internet.
- Não há tela para trocar senha nem para desativar usuário.
