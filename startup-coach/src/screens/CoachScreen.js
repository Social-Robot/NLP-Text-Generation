import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, ActivityIndicator, Alert,
} from 'react-native';
import { askClaude } from '../api';

const QUICK_STARTS = [
  "What should be my top priority right now?",
  "What are the biggest risks I'm not seeing?",
  "How do I validate this quickly and cheaply?",
  "Am I too early or too late for this market?",
  "Should I pivot or persevere?",
];

export default function CoachScreen({ route }) {
  const { ideaContext, ideaTitle } = route.params || {};
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const listRef = useRef(null);

  async function send(text) {
    const msg = (text || input).trim();
    if (!msg || loading) return;
    setInput('');

    const updated = [...messages, { role: 'user', content: msg }];
    setMessages(updated);
    setLoading(true);

    try {
      const reply = await askClaude(updated, ideaContext);
      setMessages(prev => [...prev, { role: 'assistant', content: reply }]);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    } catch (e) {
      Alert.alert('Error', e.message);
      setMessages(prev => prev.slice(0, -1));
    }
    setLoading(false);
  }

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
      <View style={s.root}>
        {messages.length === 0 && (
          <View style={s.welcome}>
            {ideaTitle && <Text style={s.welcomeIdea}>Re: {ideaTitle}</Text>}
            <Text style={s.welcomeHint}>Quick starts:</Text>
            {QUICK_STARTS.map(q => (
              <TouchableOpacity key={q} style={s.quickStart} onPress={() => send(q)}>
                <Text style={s.quickStartTxt}>{q}</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(_, i) => String(i)}
          contentContainerStyle={s.msgs}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View style={[s.bubble, item.role === 'user' ? s.userBubble : s.aiBubble]}>
              <Text style={[s.bubbleTxt, item.role === 'user' ? s.userTxt : s.aiTxt]}>
                {item.content}
              </Text>
            </View>
          )}
        />

        {loading && (
          <View style={s.loadingRow}>
            <ActivityIndicator size="small" color="#4A90D9" />
            <Text style={s.loadingTxt}>Coach is thinking...</Text>
          </View>
        )}

        <View style={s.inputRow}>
          <TextInput
            style={s.input}
            placeholder="Ask your coach..."
            placeholderTextColor="#aaa"
            value={input}
            onChangeText={setInput}
            multiline
            maxHeight={100}
          />
          <TouchableOpacity style={[s.sendBtn, loading && s.sendBtnDisabled]} onPress={() => send()} disabled={loading}>
            <Text style={s.sendBtnTxt}>↑</Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F5F0' },
  welcome: { padding: 20, paddingBottom: 0 },
  welcomeIdea: { fontSize: 13, color: '#888', marginBottom: 12, fontStyle: 'italic' },
  welcomeHint: { fontSize: 12, fontWeight: '700', color: '#aaa', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 10 },
  quickStart: { backgroundColor: '#fff', borderRadius: 10, padding: 12, marginBottom: 8, elevation: 1 },
  quickStartTxt: { fontSize: 14, color: '#4A90D9', fontWeight: '500' },
  msgs: { padding: 16, paddingBottom: 8, flexGrow: 1 },
  bubble: { maxWidth: '82%', borderRadius: 16, padding: 12, marginBottom: 10 },
  userBubble: { alignSelf: 'flex-end', backgroundColor: '#1A1A2E' },
  aiBubble: { alignSelf: 'flex-start', backgroundColor: '#fff', elevation: 1 },
  bubbleTxt: { fontSize: 15, lineHeight: 22 },
  userTxt: { color: '#fff' },
  aiTxt: { color: '#333' },
  loadingRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 8, gap: 8 },
  loadingTxt: { color: '#888', fontSize: 13 },
  inputRow: { flexDirection: 'row', padding: 10, gap: 8, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee', alignItems: 'flex-end' },
  input: { flex: 1, backgroundColor: '#F5F5F0', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 10, fontSize: 15, color: '#333' },
  sendBtn: { backgroundColor: '#4A90D9', width: 40, height: 40, borderRadius: 20, justifyContent: 'center', alignItems: 'center' },
  sendBtnDisabled: { backgroundColor: '#aaa' },
  sendBtnTxt: { color: '#fff', fontSize: 20, fontWeight: '700' },
});
