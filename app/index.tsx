import { useCallback, useEffect, useState } from 'react';
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { adicionarMercado, initDatabase, listarMercados, type Mercado } from '../src/db/database';

export default function HomeScreen() {
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState('');
  const [mercados, setMercados] = useState<Mercado[]>([]);
  const [databaseReady, setDatabaseReady] = useState(false);
  const [saving, setSaving] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  const carregarMercados = useCallback(async () => {
    const dados = await listarMercados();
    setMercados(dados);
  }, []);

  useEffect(() => {
    let ativo = true;

    const inicializar = async () => {
      try {
        await initDatabase();
        const dados = await listarMercados();
        if (ativo) {
          setMercados(dados);
          setDatabaseReady(true);
        }
      } catch (error) {
        console.error('Não foi possível inicializar o banco de dados:', error);
        if (ativo) {
          setErro('Não foi possível abrir o banco de dados local.');
        }
      }
    };

    void inicializar();
    return () => {
      ativo = false;
    };
  }, []);

  const handleSalvar = async () => {
    const nomeNormalizado = nome.trim();
    if (!nomeNormalizado) {
      setErro('Informe o nome do mercado para continuar.');
      return;
    }

    setSaving(true);
    setErro(null);
    try {
      await adicionarMercado(nomeNormalizado, tipo.trim());
      setNome('');
      setTipo('');
      await carregarMercados();
    } catch (error) {
      console.error('Não foi possível salvar o mercado:', error);
      setErro('Não foi possível salvar o mercado. Tente novamente.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Cadastro de Mercados</Text>
      <Text style={styles.descricao}>Cadastre os estabelecimentos para comparar preços.</Text>

      <TextInput
        accessibilityLabel="Nome do mercado"
        style={styles.input}
        placeholder="Nome do mercado"
        placeholderTextColor="#82908a"
        value={nome}
        onChangeText={setNome}
        returnKeyType="next"
      />
      <TextInput
        accessibilityLabel="Tipo do mercado"
        style={styles.input}
        placeholder="Tipo (Ex: Supermercado, Bar)"
        placeholderTextColor="#82908a"
        value={tipo}
        onChangeText={setTipo}
        returnKeyType="done"
        onSubmitEditing={handleSalvar}
      />

      <Pressable accessibilityRole="button" style={styles.botao} onPress={handleSalvar}>
        <Text style={styles.textoBotao}>{saving ? 'Salvando…' : 'Salvar Mercado'}</Text>
      </Pressable>

      {erro ? <Text accessibilityRole="alert" style={styles.erro}>{erro}</Text> : null}

      <Text style={styles.subtitulo}>Mercados cadastrados</Text>
      <FlatList
        data={mercados}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={mercados.length === 0 ? styles.listaVazia : styles.lista}
        ListEmptyComponent={
          <Text style={styles.vazio}>
            {databaseReady ? 'Seus mercados aparecerão aqui.' : 'Carregando mercados…'}
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.itemLista}>
            <Text style={styles.nomeMercado}>{item.nome}</Text>
            <Text style={styles.tipoMercado}>{item.tipo || 'Tipo não informado'}</Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, paddingHorizontal: 20, paddingTop: 56, backgroundColor: '#f5f8f6' },
  titulo: { color: '#173d2c', fontSize: 26, fontWeight: '700' },
  descricao: { color: '#607168', fontSize: 15, marginTop: 8, marginBottom: 24 },
  input: {
    backgroundColor: '#fff',
    borderColor: '#d6e0da',
    borderRadius: 12,
    borderWidth: 1,
    color: '#183328',
    fontSize: 16,
    marginBottom: 12,
    minHeight: 52,
    paddingHorizontal: 16,
  },
  botao: {
    alignItems: 'center',
    backgroundColor: '#217a4b',
    borderRadius: 12,
    justifyContent: 'center',
    minHeight: 52,
    marginTop: 4,
  },
  textoBotao: { color: '#fff', fontSize: 16, fontWeight: '700' },
  erro: { color: '#a33232', fontSize: 14, marginTop: 10 },
  subtitulo: { color: '#173d2c', fontSize: 19, fontWeight: '700', marginTop: 30, marginBottom: 12 },
  lista: { paddingBottom: 24 },
  listaVazia: { flexGrow: 1 },
  vazio: { color: '#748279', fontSize: 15, paddingVertical: 20 },
  itemLista: {
    backgroundColor: '#fff',
    borderColor: '#e0e8e3',
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 10,
    padding: 16,
  },
  nomeMercado: { color: '#193a2b', fontSize: 16, fontWeight: '600' },
  tipoMercado: { color: '#68776e', fontSize: 14, marginTop: 4 },
});
