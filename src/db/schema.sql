-- Tabela de Mercados
CREATE TABLE IF NOT EXISTS mercados (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    tipo TEXT, -- Ex: Supermercado, Bar, Mercearia
    criado_em TEXT DEFAULT CURRENT_TIMESTAMP
);

-- Tabela de Produtos
CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    categoria TEXT, -- Ex: Alimentos, Limpeza, Bebidas
    unidade TEXT, -- Ex: kg, un, litro
    codigo_barras TEXT
);

-- Tabela de Preços (Onde a mágica do comparador acontece)
CREATE TABLE IF NOT EXISTS precos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id INTEGER,
    mercado_id INTEGER,
    valor REAL NOT NULL,
    data_registro TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (produto_id) REFERENCES produtos(id),
    FOREIGN KEY (mercado_id) REFERENCES mercados(id)
);