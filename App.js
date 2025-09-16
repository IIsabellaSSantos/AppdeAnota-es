import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function App() {
  const [notaAtual, setNotaAtual] = useState('');
  const [notas, setNotas] = useState([]);
  const [modoEdicao, setModoEdicao] = useState(false);
  const [idEditando, setIdEditando] = useState(null);

  const [modalVisivel, setModalVisivel] = useState(false);
  const [idExcluir, setIdExcluir] = useState(null);

  useEffect(() => {
    carregarNotas();
  }, []);

  const carregarNotas = async () => {
    try {
      const json = await AsyncStorage.getItem('notas');
      if (json !== null) {
        setNotas(JSON.parse(json));
      }
    } catch (error) {
      console.error('Erro ao carregar notas', error);
    }
  };

  const salvarNota = async () => {
    if (notaAtual.trim() === '') return;

    let novasNotas;

    if (modoEdicao) {
      novasNotas = notas.map(nota =>
        nota.id === idEditando ? { ...nota, texto: notaAtual } : nota
      );
      setModoEdicao(false);
      setIdEditando(null);
    } else {
      const novaNota = {
        id: Date.now().toString(),
        texto: notaAtual,
      };
      novasNotas = [...notas, novaNota];
    }

    setNotas(novasNotas);
    setNotaAtual('');
    await AsyncStorage.setItem('notas', JSON.stringify(novasNotas));
  };

  const editarNota = (nota) => {
    setNotaAtual(nota.texto);
    setModoEdicao(true);
    setIdEditando(nota.id);
  };

  const abrirModalExclusao = (id) => {
    setIdExcluir(id);
    setModalVisivel(true);
  };

  const excluirNota = async () => {
    const novasNotas = notas.filter(nota => nota.id !== idExcluir);
    setNotas(novasNotas);
    await AsyncStorage.setItem('notas', JSON.stringify(novasNotas));
    setModalVisivel(false);
    setIdExcluir(null);
  };

  const excluirTodasNotas = async () => {
    setNotas([]);
    await AsyncStorage.removeItem('notas');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>💜 Minhas Anotações</Text>

      <TextInput
        style={styles.input}
        placeholder="Digite sua anotação..."
        value={notaAtual}
        onChangeText={setNotaAtual}
        placeholderTextColor="#aaa"
      />

      <TouchableOpacity style={styles.botao} onPress={salvarNota}>
        <Text style={styles.textoBotao}>
          {modoEdicao ? '💾 Salvar Edição' : '➕ Adicionar'}
        </Text>
      </TouchableOpacity>

      <Text style={styles.contador}>Total de anotações: {notas.length}</Text>

      {notas.length > 0 && (
        <TouchableOpacity style={styles.botaoRemoverTudo} onPress={excluirTodasNotas}>
          <Text style={styles.textoBotao}>🗑️ Remover Todas</Text>
        </TouchableOpacity>
      )}

      <FlatList
        data={notas}
        keyExtractor={(item) => item.id}
        extraData={notas}
        renderItem={({ item }) => (
          <View style={styles.nota}>
            <Text style={styles.textoNota}>{item.texto}</Text>

            <View style={styles.botoes}>
              <TouchableOpacity onPress={() => editarNota(item)}>
                <Text style={styles.editar}>✏️ Editar</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => abrirModalExclusao(item.id)}>
                <Text style={styles.excluir}>🗑️ Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Modal de confirmação */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={modalVisivel}
        onRequestClose={() => setModalVisivel(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitulo}>Confirmar Exclusão</Text>
            <Text style={styles.modalTexto}>Deseja realmente excluir esta anotação?</Text>

            <View style={styles.modalBotoes}>
              <TouchableOpacity
                style={[styles.modalBotao, { backgroundColor: '#999' }]}
                onPress={() => setModalVisivel(false)}
              >
                <Text style={styles.modalTextoBotao}>Cancelar</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalBotao, { backgroundColor: '#8e24aa' }]}
                onPress={excluirNota}
              >
                <Text style={styles.modalTextoBotao}>Excluir</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#F3E5F5', // lilás clarinho
  },
  titulo: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
    color: '#4A148C', // roxo escuro
  },
  input: {
    borderWidth: 1,
    borderColor: '#BA68C8',
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    backgroundColor: '#fff',
    fontSize: 16,
  },
  botao: {
    backgroundColor: '#7B1FA2',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 15,
    elevation: 2,
  },
  botaoRemoverTudo: {
    backgroundColor: '#6A1B9A',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
    elevation: 2,
  },
  textoBotao: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  contador: {
    fontSize: 16,
    marginBottom: 15,
    textAlign: 'center',
    color: '#4A148C',
  },
  nota: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 12,
    marginBottom: 12,
    elevation: 3,
    borderWidth: 2,
    borderColor: '#AB47BC', // borda roxa diferente
  },
  textoNota: {
    fontSize: 16,
    color: '#311B92',
  },
  botoes: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 10,
  },
  editar: {
    color: '#5E35B1',
    fontWeight: 'bold',
    marginRight: 20,
    fontSize: 15,
  },
  excluir: {
    color: '#D500F9',
    fontWeight: 'bold',
    fontSize: 15,
  },
  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContainer: {
    width: '80%',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 20,
    alignItems: 'center',
    elevation: 5,
  },
  modalTitulo: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
    color: '#4A148C',
  },
  modalTexto: {
    fontSize: 16,
    color: '#555',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalBotoes: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  modalBotao: {
    flex: 1,
    padding: 12,
    marginHorizontal: 5,
    borderRadius: 10,
    alignItems: 'center',
  },
  modalTextoBotao: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 15,
  },
});
