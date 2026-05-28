import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TextInput, TouchableOpacity } from 'react-native';
import { getSettings, saveSettings } from '../storage';

export default function SettingsScreen() {
  const [apiKey, setApiKey] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings().then(s => setApiKey(s.anthropicApiKey || ''));
  }, []);

  async function save() {
    await saveSettings({ anthropicApiKey: apiKey.trim() });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  return (
    <View style={s.root}>
      <View style={s.section}>
        <Text style={s.label}>Anthropic API Key</Text>
        <Text style={s.hint}>
          Powers the Claude Coach feature. Get your key at{'\n'}
          <Text style={s.link}>console.anthropic.com → API Keys</Text>
        </Text>
        <TextInput
          style={s.input}
          placeholder="sk-ant-..."
          placeholderTextColor="#bbb"
          value={apiKey}
          onChangeText={setApiKey}
          secureTextEntry
          autoCapitalize="none"
          autoCorrect={false}
        />
        <TouchableOpacity style={[s.btn, saved && s.btnSaved]} onPress={save}>
          <Text style={s.btnTxt}>{saved ? '✓ Saved!' : 'Save API Key'}</Text>
        </TouchableOpacity>
      </View>

      <View style={s.section}>
        <Text style={s.label}>Tips</Text>
        <Text style={s.hint}>
          • Long press any theme or idea to delete it{'\n'}
          • Themes keep ideas alive even if one idea hits a dead end{'\n'}
          • Use "Revisit" status with conditions instead of deleting promising ideas{'\n'}
          • Open an idea and tap "Ask Claude Coach" for context-aware advice
        </Text>
      </View>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5F0', padding: 16 },
  section: { backgroundColor: '#fff', borderRadius: 14, padding: 18, marginBottom: 14 },
  label: { fontSize: 11, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 1.2, marginBottom: 10 },
  hint: { fontSize: 14, color: '#666', lineHeight: 21, marginBottom: 14 },
  link: { color: '#4A90D9', fontWeight: '600' },
  input: { borderWidth: 1.5, borderColor: '#ddd', borderRadius: 10, padding: 12, fontSize: 14, color: '#333' },
  btn: { backgroundColor: '#1A1A2E', borderRadius: 10, padding: 14, alignItems: 'center', marginTop: 12 },
  btnSaved: { backgroundColor: '#4CAF50' },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
