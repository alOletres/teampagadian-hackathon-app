import { useRef } from 'react';
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  TextInput,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { useChat, PROMPT_CHIPS } from '../hooks/use-chat';
import { Typography } from '@/shared/components/ui/Typography';
import type { ChatMessage } from '@/shared/types/api';

function MessageBubble({ message }: { message: ChatMessage }) {
  const isUser = message.role === 'user';

  return (
    <View className={`flex-row ${isUser ? 'justify-end' : 'justify-start'}`}>
      <View
        className={`max-w-[80%] rounded-2xl px-4 py-3 ${
          isUser ? 'bg-raket-primary rounded-br-sm' : 'bg-raket-surface rounded-bl-sm'
        }`}
      >
        <Typography
          variant="caption"
          style={{ color: isUser ? '#0A0F1E' : '#F9FAFB', lineHeight: 20 }}
        >
          {message.content || '…'}
        </Typography>
      </View>
    </View>
  );
}

export function ChatScreen() {
  const insets = useSafeAreaInsets();
  const [input, setInput] = useState('');
  const listRef = useRef<FlatList>(null);
  const { messages, sendMessage, streaming, clearHistory } = useChat();

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;
    setInput('');
    await sendMessage(trimmed);
    listRef.current?.scrollToEnd({ animated: true });
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      className="flex-1 bg-raket-bg"
      keyboardVerticalOffset={0}
    >
      <View
        style={{ paddingTop: insets.top + 16 }}
        className="flex-row items-center justify-between px-4 pb-4 border-b border-raket-border"
      >
        <View className="gap-0.5">
          <Typography variant="h2">Ask your books</Typography>
          <Typography variant="caption" color="muted">
            Powered by Claude
          </Typography>
        </View>
        {messages.length > 0 && (
          <Pressable onPress={clearHistory} className="p-2">
            <Ionicons name="trash-outline" size={20} color="#6B7280" />
          </Pressable>
        )}
      </View>

      {messages.length === 0 ? (
        <ScrollView
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
        >
          <Typography color="muted" style={{ marginBottom: 8 }}>
            Ask anything about your earnings, clients, or taxes.
          </Typography>
          {PROMPT_CHIPS.map((chip) => (
            <Pressable
              key={chip}
              onPress={() => handleSend(chip)}
              className="bg-raket-surface border border-raket-border rounded-xl px-4 py-3 active:opacity-75"
            >
              <Typography variant="caption">{chip}</Typography>
            </Pressable>
          ))}
        </ScrollView>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <MessageBubble message={item} />}
          contentContainerStyle={{ padding: 16, gap: 12 }}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
        />
      )}

      {streaming && (
        <View className="px-4 py-2 flex-row items-center gap-2">
          <ActivityIndicator size="small" color="#F59E0B" />
          <Typography variant="caption" color="muted">
            Claude is thinking…
          </Typography>
        </View>
      )}

      <View
        style={{ paddingBottom: insets.bottom + 8 }}
        className="flex-row items-end gap-2 px-4 pt-3 border-t border-raket-border"
      >
        <TextInput
          value={input}
          onChangeText={setInput}
          placeholder="Ask about your earnings…"
          placeholderTextColor="#6B7280"
          multiline
          maxLength={500}
          className="flex-1 bg-raket-surface border border-raket-border rounded-2xl px-4 py-3 text-white text-sm max-h-28"
          onSubmitEditing={() => handleSend(input)}
          blurOnSubmit={false}
        />
        <Pressable
          onPress={() => handleSend(input)}
          disabled={!input.trim() || streaming}
          className={`bg-raket-primary rounded-2xl p-3 ${!input.trim() || streaming ? 'opacity-40' : ''}`}
        >
          <Ionicons name="arrow-up" size={20} color="#0A0F1E" />
        </Pressable>
      </View>
    </KeyboardAvoidingView>
  );
}
