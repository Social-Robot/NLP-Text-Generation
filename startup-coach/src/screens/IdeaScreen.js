import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  Alert, KeyboardAvoidingView, Platform,
} from 'react-native';
import { saveIdea } from '../storage';

const STATUSES = [
  { key: 'active', label: 'Active', color: '#4CAF50' },
  { key: 'revisit', label: 'Revisit', color: '#FF9800' },
  { key: 'ruled_out', label: 'Ruled Out', color: '#F44336' },
];

const RATIONALE_PLACEHOLDER = {
  active: 'Key assumptions, risks, or notes...',
  revisit: 'When / under what conditions to revisit this?',
  ruled_out: 'Why ruled out? What would need to change to make this viable?',
};

export default function IdeaScreen({ route, navigation }) {
  const { idea: init, themeName } = route.params;
  const [idea, setIdea] = useState({ tags: [], nextSteps: [], ...init });
  const [newTag, setNewTag] = useState('');
  const [newStep, setNewStep] = useState('');
  const [saving, setSaving] = useState(false);

  function set(field, val) { setIdea(prev => ({ ...prev, [field]: val })); }

  async function save() {
    if (!idea.title?.trim()) { Alert.alert('Title required', 'Add a title for this idea.'); return; }
    setSaving(true);
    try {
      await saveIdea(idea);
      navigation.goBack();
    } catch (e) {
      Alert.alert('Error', e.message);
      setSaving(false);
    }
  }

  function addTag() {
    const t = newTag.trim();
    if (!t || idea.tags.includes(t)) return;
    set('tags', [...idea.tags, t]);
    setNewTag('');
  }

  function addStep() {
    const t = newStep.trim();
    if (!t) return;
    set('nextSteps', [...idea.nextSteps, { id: Date.now().toString(), text: t, done: false }]);
    setNewStep('');
  }

  function toggleStep(id) {
    set('nextSteps', idea.nextSteps.map(s => s.id === id ? { ...s, done: !s.done } : s));
  }

  function buildContext() {
    return [
      `Theme: ${themeName}`,
      `Idea: ${idea.title}`,
      idea.description && `Description: ${idea.description}`,
      `Status: ${idea.status}`,
      idea.tags?.length && `Tags: ${idea.tags.join(', ')}`,
      idea.nextSteps?.length && `Next steps: ${idea.nextSteps.map(s => `${s.done ? '✓' : '○'} ${s.text}`).join('; ')}`,
      idea.rationale && `Notes: ${idea.rationale}`,
    ].filter(Boolean).join('\n');
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView style={s.root} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">

        {/* Title */}
        <TextInput
          style={s.titleInput}
          placeholder="Idea title..."
          placeholderTextColor="#bbb"
          value={idea.title}
          onChangeText={v => set('title', v)}
        />

        {/* Status */}
        <Label>Status</Label>
        <View style={s.statusRow}>
          {STATUSES.map(st => (
            <TouchableOpacity
              key={st.key}
              style={[s.statusBtn, idea.status === st.key && { backgroundColor: st.color, borderColor: st.color }]}
              onPress={() => set('status', st.key)}
            >
              <Text style={[s.statusBtnTxt, idea.status === st.key && { color: '#fff' }]}>{st.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* Description */}
        <Label>Description</Label>
        <TextInput
          style={s.textarea}
          placeholder="What's the idea? What problem does it solve?"
          placeholderTextColor="#bbb"
          value={idea.description}
          onChangeText={v => set('description', v)}
          multiline
          textAlignVertical="top"
        />

        {/* Tags */}
        <Label>Tags</Label>
        <View style={s.chips}>
          {idea.tags.map(t => (
            <TouchableOpacity key={t} style={s.chip} onPress={() => set('tags', idea.tags.filter(x => x !== t))}>
              <Text style={s.chipTxt}>{t} ×</Text>
            </TouchableOpacity>
          ))}
        </View>
        <Row>
          <TextInput
            style={[s.inlineInput, { flex: 1 }]}
            placeholder="Add tag (B2C, AI, SaaS...)..."
            placeholderTextColor="#bbb"
            value={newTag}
            onChangeText={setNewTag}
            onSubmitEditing={addTag}
            blurOnSubmit={false}
          />
          <TouchableOpacity style={s.addBtn} onPress={addTag}><Text style={s.addBtnTxt}>Add</Text></TouchableOpacity>
        </Row>

        {/* Next Steps */}
        <Label>Next Steps</Label>
        {idea.nextSteps.map(step => (
          <TouchableOpacity key={step.id} style={s.stepRow} onPress={() => toggleStep(step.id)}>
            <Text style={s.check}>{step.done ? '☑' : '☐'}</Text>
            <Text style={[s.stepTxt, step.done && s.stepDone]} numberOfLines={2}>{step.text}</Text>
            <TouchableOpacity onPress={() => set('nextSteps', idea.nextSteps.filter(x => x.id !== step.id))}>
              <Text style={s.removeX}>×</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        ))}
        <Row>
          <TextInput
            style={[s.inlineInput, { flex: 1 }]}
            placeholder="Add a next step..."
            placeholderTextColor="#bbb"
            value={newStep}
            onChangeText={setNewStep}
            onSubmitEditing={addStep}
            blurOnSubmit={false}
          />
          <TouchableOpacity style={s.addBtn} onPress={addStep}><Text style={s.addBtnTxt}>Add</Text></TouchableOpacity>
        </Row>

        {/* Rationale */}
        <Label>{idea.status === 'ruled_out' ? 'Why Ruled Out' : idea.status === 'revisit' ? 'Revisit Conditions' : 'Notes / Rationale'}</Label>
        <TextInput
          style={s.textarea}
          placeholder={RATIONALE_PLACEHOLDER[idea.status]}
          placeholderTextColor="#bbb"
          value={idea.rationale}
          onChangeText={v => set('rationale', v)}
          multiline
          textAlignVertical="top"
        />

        {/* Actions */}
        <TouchableOpacity style={s.coachBtn} onPress={() => navigation.navigate('Coach', { ideaContext: buildContext(), ideaTitle: idea.title })}>
          <Text style={s.coachBtnTxt}>Ask Claude Coach</Text>
        </TouchableOpacity>
        <TouchableOpacity style={s.saveBtn} onPress={save} disabled={saving}>
          <Text style={s.saveBtnTxt}>{saving ? 'Saving...' : 'Save Idea'}</Text>
        </TouchableOpacity>
        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

function Label({ children }) {
  return <Text style={s.label}>{children}</Text>;
}

function Row({ children }) {
  return <View style={s.row}>{children}</View>;
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5F0' },
  content: { padding: 16 },
  titleInput: { fontSize: 24, fontWeight: '700', color: '#1A1A2E', borderBottomWidth: 2, borderBottomColor: '#ddd', paddingBottom: 10, marginBottom: 4 },
  label: { fontSize: 11, fontWeight: '700', color: '#888', textTransform: 'uppercase', letterSpacing: 1.2, marginTop: 22, marginBottom: 8 },
  statusRow: { flexDirection: 'row', gap: 8 },
  statusBtn: { borderWidth: 1.5, borderColor: '#ccc', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 7 },
  statusBtnTxt: { fontSize: 14, fontWeight: '600', color: '#666' },
  textarea: { backgroundColor: '#fff', borderRadius: 10, padding: 12, fontSize: 15, color: '#333', minHeight: 80, elevation: 1 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 8 },
  chip: { backgroundColor: '#1A1A2E', borderRadius: 14, paddingHorizontal: 10, paddingVertical: 5 },
  chipTxt: { color: '#fff', fontSize: 13 },
  row: { flexDirection: 'row', gap: 8, alignItems: 'center' },
  inlineInput: { backgroundColor: '#fff', borderRadius: 8, padding: 10, fontSize: 14, color: '#333', elevation: 1 },
  addBtn: { backgroundColor: '#ddd', borderRadius: 8, paddingHorizontal: 14, paddingVertical: 10 },
  addBtnTxt: { fontWeight: '700', color: '#444' },
  stepRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 8, padding: 10, marginBottom: 6, elevation: 1 },
  check: { fontSize: 18, marginRight: 8 },
  stepTxt: { flex: 1, fontSize: 14, color: '#333' },
  stepDone: { textDecorationLine: 'line-through', color: '#aaa' },
  removeX: { fontSize: 20, color: '#ccc', paddingLeft: 8 },
  coachBtn: { backgroundColor: '#4A90D9', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 28 },
  coachBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  saveBtn: { backgroundColor: '#1A1A2E', borderRadius: 12, padding: 16, alignItems: 'center', marginTop: 10 },
  saveBtnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
});
