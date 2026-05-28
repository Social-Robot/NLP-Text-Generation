import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  Alert, Pressable, TextInput, Modal,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getThemes, saveTheme, deleteTheme, getIdeas } from '../storage';

const CARD_COLORS = [
  '#FFE4B5', '#B5E4FF', '#B5FFD4', '#FFB5E4',
  '#E4B5FF', '#FFD4B5', '#D4FFB5', '#B5B5FF',
];

export default function HomeScreen({ navigation }) {
  const [themes, setThemes] = useState([]);
  const [counts, setCounts] = useState({});
  const [modal, setModal] = useState(false);
  const [name, setName] = useState('');

  useFocusEffect(useCallback(() => { load(); }, []));

  async function load() {
    const t = await getThemes();
    setThemes(t);
    const ideas = await getIdeas();
    const c = {};
    ideas.forEach(i => {
      if (!c[i.themeId]) c[i.themeId] = { active: 0, total: 0 };
      c[i.themeId].total++;
      if (i.status === 'active') c[i.themeId].active++;
    });
    setCounts(c);
  }

  async function addTheme() {
    if (!name.trim()) return;
    await saveTheme({ name: name.trim(), color: CARD_COLORS[themes.length % CARD_COLORS.length] });
    setName('');
    setModal(false);
    load();
  }

  function confirmDelete(theme) {
    Alert.alert('Delete Theme', `Delete "${theme.name}" and all its ideas?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteTheme(theme.id); load(); } },
    ]);
  }

  return (
    <View style={s.root}>
      <FlatList
        data={themes}
        keyExtractor={t => t.id}
        contentContainerStyle={s.list}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyH}>No themes yet</Text>
            <Text style={s.emptySub}>Tap "+ New Theme" to add your first startup theme.</Text>
          </View>
        }
        renderItem={({ item }) => {
          const c = counts[item.id] || { active: 0, total: 0 };
          return (
            <Pressable
              style={[s.card, { backgroundColor: item.color }]}
              onPress={() => navigation.navigate('Theme', { theme: item })}
              onLongPress={() => confirmDelete(item)}
            >
              <Text style={s.cardTitle}>{item.name}</Text>
              <Text style={s.cardMeta}>{c.active} active · {c.total} ideas total</Text>
            </Pressable>
          );
        }}
      />

      <View style={s.bottomRow}>
        <TouchableOpacity style={s.fabSecondary} onPress={() => navigation.navigate('Settings')}>
          <Text style={s.fabSecondaryText}>⚙ Settings</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.fab} onPress={() => setModal(true)}>
          <Text style={s.fabText}>+ New Theme</Text>
        </TouchableOpacity>
      </View>

      <Modal visible={modal} transparent animationType="fade">
        <Pressable style={s.overlay} onPress={() => setModal(false)}>
          <Pressable style={s.dialog} onPress={() => {}}>
            <Text style={s.dialogTitle}>New Theme</Text>
            <TextInput
              style={s.input}
              placeholder="e.g. EdTech, HealthTech, B2B SaaS..."
              value={name}
              onChangeText={setName}
              autoFocus
              onSubmitEditing={addTheme}
              placeholderTextColor="#aaa"
            />
            <TouchableOpacity style={s.dialogBtn} onPress={addTheme}>
              <Text style={s.dialogBtnText}>Add Theme</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5F0' },
  list: { padding: 16, paddingBottom: 110 },
  card: { borderRadius: 14, padding: 20, marginBottom: 12 },
  cardTitle: { fontSize: 20, fontWeight: '700', color: '#1A1A2E' },
  cardMeta: { marginTop: 6, fontSize: 13, color: '#555' },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 32 },
  emptyH: { fontSize: 20, fontWeight: '700', color: '#555' },
  emptySub: { marginTop: 8, fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
  bottomRow: { position: 'absolute', bottom: 24, left: 16, right: 16, flexDirection: 'row', gap: 10 },
  fab: { flex: 1, backgroundColor: '#1A1A2E', borderRadius: 28, paddingVertical: 14, alignItems: 'center' },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 15 },
  fabSecondary: { backgroundColor: '#444', borderRadius: 28, paddingVertical: 14, paddingHorizontal: 18, alignItems: 'center' },
  fabSecondaryText: { color: '#fff', fontSize: 14 },
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'center', alignItems: 'center' },
  dialog: { backgroundColor: '#fff', borderRadius: 16, padding: 24, width: '85%' },
  dialogTitle: { fontSize: 18, fontWeight: '700', marginBottom: 16, color: '#1A1A2E' },
  input: { borderWidth: 1.5, borderColor: '#ddd', borderRadius: 10, padding: 12, fontSize: 15, color: '#333' },
  dialogBtn: { backgroundColor: '#1A1A2E', borderRadius: 10, padding: 14, marginTop: 12, alignItems: 'center' },
  dialogBtnText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
