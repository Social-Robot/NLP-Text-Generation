import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, SectionList, TouchableOpacity,
  Alert, Pressable,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { getIdeas, deleteIdea } from '../storage';

const STATUS_COLOR = { active: '#4CAF50', ruled_out: '#F44336', revisit: '#FF9800' };
const STATUS_LABEL = { active: 'Active', ruled_out: 'Ruled Out', revisit: 'Revisit' };

function newIdea(themeId) {
  return { themeId, title: '', description: '', status: 'active', tags: [], nextSteps: [], rationale: '' };
}

export default function ThemeScreen({ route, navigation }) {
  const { theme } = route.params;
  const [ideas, setIdeas] = useState([]);

  useFocusEffect(useCallback(() => {
    navigation.setOptions({ title: theme.name });
    load();
  }, []));

  async function load() {
    setIdeas(await getIdeas(theme.id));
  }

  function sections() {
    return [
      { key: 'active', title: 'Active', data: ideas.filter(i => i.status === 'active') },
      { key: 'revisit', title: 'Revisit', data: ideas.filter(i => i.status === 'revisit') },
      { key: 'ruled_out', title: 'Ruled Out', data: ideas.filter(i => i.status === 'ruled_out') },
    ].filter(s => s.data.length > 0);
  }

  function open(idea) {
    navigation.navigate('Idea', { idea, themeName: theme.name });
  }

  function confirmDelete(idea) {
    Alert.alert('Delete Idea', `Delete "${idea.title || 'this idea'}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: async () => { await deleteIdea(idea.id); load(); } },
    ]);
  }

  return (
    <View style={s.root}>
      <SectionList
        sections={sections()}
        keyExtractor={item => item.id}
        contentContainerStyle={s.list}
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyH}>No ideas yet</Text>
            <Text style={s.emptySub}>Tap "+ Add Idea" to capture your first idea in this theme.</Text>
          </View>
        }
        renderSectionHeader={({ section }) => (
          <View style={s.sectionRow}>
            <View style={[s.dot, { backgroundColor: STATUS_COLOR[section.key] }]} />
            <Text style={s.sectionTitle}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => (
          <Pressable
            style={s.card}
            onPress={() => open(item)}
            onLongPress={() => confirmDelete(item)}
          >
            <View style={s.cardRow}>
              <Text style={s.cardTitle} numberOfLines={2}>{item.title || 'Untitled'}</Text>
              <View style={[s.badge, { backgroundColor: STATUS_COLOR[item.status] }]}>
                <Text style={s.badgeText}>{STATUS_LABEL[item.status]}</Text>
              </View>
            </View>
            {item.tags?.length > 0 && (
              <View style={s.tags}>
                {item.tags.map(t => (
                  <View key={t} style={s.tag}><Text style={s.tagText}>{t}</Text></View>
                ))}
              </View>
            )}
            {item.nextSteps?.some(st => !st.done) && (
              <Text style={s.nextStep} numberOfLines={1}>
                → {item.nextSteps.find(st => !st.done)?.text}
              </Text>
            )}
          </Pressable>
        )}
      />
      <TouchableOpacity style={s.fab} onPress={() => open(newIdea(theme.id))}>
        <Text style={s.fabText}>+ Add Idea</Text>
      </TouchableOpacity>
    </View>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5F0' },
  list: { padding: 16, paddingBottom: 100 },
  sectionRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: '#666', textTransform: 'uppercase', letterSpacing: 1 },
  card: { backgroundColor: '#fff', borderRadius: 12, padding: 14, marginBottom: 8, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 4 },
  cardRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: '#1A1A2E', flex: 1, marginRight: 8 },
  badge: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  badgeText: { color: '#fff', fontSize: 11, fontWeight: '700' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 8, gap: 6 },
  tag: { backgroundColor: '#EEF', borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 },
  tagText: { fontSize: 12, color: '#444' },
  nextStep: { marginTop: 8, fontSize: 13, color: '#888', fontStyle: 'italic' },
  empty: { alignItems: 'center', marginTop: 80, paddingHorizontal: 32 },
  emptyH: { fontSize: 18, fontWeight: '700', color: '#555' },
  emptySub: { marginTop: 8, fontSize: 14, color: '#888', textAlign: 'center', lineHeight: 20 },
  fab: { position: 'absolute', bottom: 24, left: 16, right: 16, backgroundColor: '#1A1A2E', borderRadius: 28, paddingVertical: 16, alignItems: 'center' },
  fabText: { color: '#fff', fontWeight: '700', fontSize: 15 },
});
