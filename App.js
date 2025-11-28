import React, { useState } from 'react';
import { StyleSheet, Text, View, TextInput, Button, Image, ScrollView, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import axios from 'axios';
import { StatusBar } from 'expo-status-bar';
import DateTimePicker from '@react-native-community/datetimepicker';

// IMPORTANT: Replace this with your backend IP (ex: http://192.168.0.15:3000)
const BACKEND_URL = 'http://REPLACE_WITH_BACKEND_IP:3000';

export default function App() {
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [local, setLocal] = useState('');
  const [laboratorio, setLaboratorio] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [image, setImage] = useState(null);
  const [sending, setSending] = useState(false);

  const pickImage = async () => {
    const permission = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      Alert.alert('Permissão necessária', 'Permita o acesso à galeria.');
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      base64: true,
      quality: 0.7,
    });
    if (!result.cancelled) {
      setImage(result);
    }
  };

  const handleSubmit = async () => {
    if (!titulo || !descricao || !local || !laboratorio) {
      Alert.alert('Campos faltando', 'Por favor preencha todos os campos.');
      return;
    }
    try {
      setSending(true);
      // Prefer sending base64 (simple)
      const payload = {
        titulo,
        descricao,
        local,
        laboratorio,
        dataHora: date.toISOString(),
        fotoBase64: image ? `data:image/jpeg;base64,${image.base64}` : null
      };
      const res = await axios.post(`${BACKEND_URL}/equipamentos`, payload, {
        headers: { 'Content-Type': 'application/json' }
      });
      Alert.alert('Sucesso', 'Registro salvo com sucesso!');
      // reset
      setTitulo(''); setDescricao(''); setLocal(''); setLaboratorio(''); setImage(null);
    } catch (err) {
      console.error(err);
      Alert.alert('Erro', 'Falha ao enviar. Verifique o backend URL e se o servidor está rodando.');
    } finally {
      setSending(false);
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Registrar Equipamento com Defeito</Text>

      <TextInput placeholder="Título" style={styles.input} value={titulo} onChangeText={setTitulo} />
      <TextInput placeholder="Descrição" style={[styles.input, {height:100}]} value={descricao} onChangeText={setDescricao} multiline />
      <TextInput placeholder="Local" style={styles.input} value={local} onChangeText={setLocal} />
      <TextInput placeholder="Laboratório" style={styles.input} value={laboratorio} onChangeText={setLaboratorio} />

      <View style={{ width: '100%', marginVertical: 8 }}>
        <Button title="Selecionar Data/Hora" onPress={() => setShowDatePicker(true)} />
        <Text>Selecionado: {date.toLocaleString()}</Text>
        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="datetime"
            display="default"
            onChange={(e, selected) => {
              setShowDatePicker(false);
              if (selected) setDate(selected);
            }}
          />
        )}
      </View>

      <View style={{ width: '100%', marginVertical: 8 }}>
        <Button title="Escolher Foto" onPress={pickImage} />
        {image && <Image source={{ uri: image.uri }} style={{ width: 200, height: 200, marginTop: 8 }} />}
      </View>

      <Button title={sending ? 'Enviando...' : 'Enviar'} onPress={handleSubmit} disabled={sending} />
      <StatusBar style="auto" />
      <View style={{height:40}} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    alignItems: 'center',
    justifyContent: 'flex-start'
  },
  title: { fontSize: 20, fontWeight: 'bold', marginBottom: 12 },
  input: { width: '100%', padding: 10, borderWidth: 1, borderColor: '#ccc', borderRadius: 6, marginBottom: 8 }
});
