import * as SQLite from 'expo-sqlite';

export type Mercado = {
  id: number;
  nome: string;
  tipo: string | null;
  criado_em: string | null;
};

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;

function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = SQLite.openDatabaseAsync('marketall.db')
      .then(async (database) => {
        await database.execAsync(`
          PRAGMA foreign_keys = ON;

          CREATE TABLE IF NOT EXISTS mercados (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            tipo TEXT,
            criado_em TEXT DEFAULT CURRENT_TIMESTAMP
          );

          CREATE TABLE IF NOT EXISTS produtos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nome TEXT NOT NULL,
            categoria TEXT,
            unidade TEXT,
            codigo_barras TEXT
          );

          CREATE TABLE IF NOT EXISTS precos (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            produto_id INTEGER,
            mercado_id INTEGER,
            valor REAL NOT NULL,
            data_registro TEXT DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (produto_id) REFERENCES produtos(id),
            FOREIGN KEY (mercado_id) REFERENCES mercados(id)
          );
        `);

        return database;
      })
      .catch((error: unknown) => {
        databasePromise = null;
        throw error;
      });
  }

  return databasePromise;
}

export async function initDatabase(): Promise<void> {
  await getDatabase();
}

export async function adicionarMercado(nome: string, tipo: string): Promise<void> {
  const database = await getDatabase();
  await database.runAsync('INSERT INTO mercados (nome, tipo) VALUES (?, ?)', nome, tipo || null);
}

export async function listarMercados(): Promise<Mercado[]> {
  const database = await getDatabase();
  return database.getAllAsync<Mercado>(
    'SELECT id, nome, tipo, criado_em FROM mercados ORDER BY nome COLLATE NOCASE ASC',
  );
}
