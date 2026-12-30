import hashlib
from getpass import getpass

from database import get_conn


def gerar_hash(senha):
    return hashlib.sha256(senha.encode("utf-8")).hexdigest()


conn = get_conn()
cursor = conn.cursor()

cursor.execute("""
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario TEXT UNIQUE NOT NULL,
    senha_hash TEXT NOT NULL,
    perfil TEXT NOT NULL,
    ativo INTEGER DEFAULT 1
)
""")

# Cria o primeiro ADM. Os demais são cadastrados pela tela Cadastros > Usuários.
usuario = input("Usuário ADM: ").strip().lower()
senha = getpass("Senha: ").strip()

if not usuario or not senha:
    raise SystemExit("Informe usuário e senha.")

cursor.execute("""
    INSERT OR IGNORE INTO usuarios
    (usuario, senha_hash, perfil, ativo)
    VALUES (?, ?, 'ADM', 1)
""", (usuario, gerar_hash(senha)))
criado = cursor.rowcount == 1

conn.commit()
conn.close()

print("Usuário criado." if criado else "Usuário já existe: nada foi alterado.")
