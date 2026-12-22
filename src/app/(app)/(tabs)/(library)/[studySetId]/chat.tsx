import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  Text,
  TextInput,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import { ChatBubble } from "@/components/chat-bubble";
import { EmptyState } from "@/components/empty-state";
import { createConversation } from "@/features/study-sets/actions";
import {
  type Message,
  pickConversation,
  studySetKeys,
  useConversations,
  useMessages,
  useStudySet,
} from "@/features/study-sets/query";
import { sendChatMessage } from "@/lib/api-client";

const STARTER_PROMPTS = [
  "Explain the core concepts in simple terms",
  "Quiz me with 3 practice questions",
  "What are the most important takeaways?",
] as const;

export default function ChatScreen() {
  const { studySetId } = useLocalSearchParams<{ studySetId: string }>();
  const insets = useSafeAreaInsets();
  const queryClient = useQueryClient();
  const listRef = useRef<FlatList<Message>>(null);

  const [selectedConversationId, setSelectedConversationId] = useState<
    string | null
  >(null);
  const [input, setInput] = useState("");
  const [pendingUserText, setPendingUserText] = useState<string | null>(null);

  const { data: studySet } = useStudySet(studySetId);
  const { data: conversations, isLoading: loadingConversations } =
    useConversations(studySetId);

  const picked = pickConversation(conversations);
  const activeConversationId = selectedConversationId ?? picked?.id ?? "";

  const { data: messages, isLoading: loadingMessages } =
    useMessages(activeConversationId);

  const newChatMutation = useMutation({
    mutationFn: () => createConversation(studySetId),
    onSuccess: (conversation) => {
      setSelectedConversationId(conversation.id);
      queryClient.invalidateQueries({
        queryKey: studySetKeys.conversations(studySetId),
      });
    },
  });

  const sendMutation = useMutation({
    mutationFn: async (text: string) => {
      let convId = activeConversationId;
      if (!convId) {
        const created = await createConversation(studySetId);
        convId = created.id;
        setSelectedConversationId(convId);
      }
      const response = await sendChatMessage(convId, text);
      return { convId, response };
    },
    onMutate: (text) => {
      setPendingUserText(text);
    },
    onSuccess: ({ convId }) => {
      setPendingUserText(null);
      queryClient.invalidateQueries({
        queryKey: studySetKeys.messages(convId),
      });
      queryClient.invalidateQueries({
        queryKey: studySetKeys.conversations(studySetId),
      });
    },
    onError: () => {
      setPendingUserText(null);
    },
  });

  const displayedMessages: Message[] = [
    ...(messages ?? []),
    ...(pendingUserText
      ? [
          {
            id: "optimistic-user",
            conversation_id: activeConversationId || "pending",
            role: "user" as const,
            content: pendingUserText,
            metadata: null,
            created_at: new Date().toISOString(),
          },
        ]
      : []),
  ];

  useEffect(() => {
    if (displayedMessages.length > 0) {
      const timer = setTimeout(() => {
        listRef.current?.scrollToEnd({ animated: true });
      }, 60);
      return () => clearTimeout(timer);
    }
  }, [displayedMessages.length, sendMutation.isPending]);

  function handleSend(overrideText?: string) {
    const trimmed = (overrideText ?? input).trim();
    if (!trimmed || sendMutation.isPending) return;
    setInput("");
    sendMutation.mutate(trimmed);
  }

  const isInitialLoading =
    loadingConversations || (!!activeConversationId && loadingMessages);

  return (
    <>
      <Stack.Screen
        options={{
          title: studySet ? `${studySet.title} · Chat` : "Study Chat",
          headerRight: () => (
            <Pressable
              disabled={newChatMutation.isPending || sendMutation.isPending}
              onPress={() => newChatMutation.mutate()}
              className="rounded-lg border border-border bg-card px-3 py-1.5 disabled:opacity-50"
            >
              <Text className="text-xs font-medium text-primary">New chat</Text>
            </Pressable>
          ),
        }}
      />

      <KeyboardAvoidingView
        className="flex-1 bg-background"
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 90 : 0}
      >
        {isInitialLoading ? (
          <View className="flex-1 items-center justify-center">
            <ActivityIndicator color="#ffc799" />
          </View>
        ) : (
          <FlatList
            ref={listRef}
            className="flex-1"
            data={displayedMessages}
            keyExtractor={(item) => item.id}
            contentContainerClassName="grow gap-3 p-4"
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => <ChatBubble message={item} />}
            ListEmptyComponent={
              <View className="flex-1 justify-center gap-4 py-8">
                <EmptyState
                  title="Ask about your study materials"
                  description="Your answers are grounded directly in the sources you uploaded to this study set."
                />
                <View className="gap-2">
                  {STARTER_PROMPTS.map((prompt) => (
                    <Pressable
                      key={prompt}
                      disabled={sendMutation.isPending}
                      onPress={() => handleSend(prompt)}
                      className="rounded-xl border border-border bg-card px-4 py-3 active:opacity-80"
                    >
                      <Text className="text-sm text-foreground">{prompt}</Text>
                    </Pressable>
                  ))}
                </View>
              </View>
            }
            ListFooterComponent={
              sendMutation.isPending ? (
                <View className="items-start pt-1">
                  <View className="flex-row items-center gap-2 rounded-2xl border border-border bg-card px-4 py-3">
                    <ActivityIndicator color="#ffc799" size="small" />
                    <Text className="text-sm text-muted">Thinking...</Text>
                  </View>
                </View>
              ) : null
            }
          />
        )}

        {sendMutation.error ? (
          <View className="mx-4 mb-2 rounded-xl border border-danger/40 bg-danger/10 px-3.5 py-2.5">
            <Text selectable className="text-xs text-danger">
              {sendMutation.error.message}
            </Text>
          </View>
        ) : null}

        <View
          className="flex-row items-end gap-2 border-t border-border bg-background px-4 pt-3"
          style={{ paddingBottom: Math.max(insets.bottom, 12) }}
        >
          <TextInput
            placeholder="Ask a question about your notes..."
            placeholderTextColor="#71717a"
            value={input}
            onChangeText={setInput}
            multiline
            maxLength={2000}
            className="max-h-28 min-h-11 flex-1 rounded-xl border border-border bg-input px-4 py-2.5 text-base text-foreground"
          />
          <Pressable
            disabled={!input.trim() || sendMutation.isPending}
            onPress={() => handleSend()}
            className="h-11 items-center justify-center rounded-xl bg-primary px-4 disabled:opacity-40"
          >
            {sendMutation.isPending ? (
              <ActivityIndicator color="#101010" size="small" />
            ) : (
              <Text className="font-semibold text-primary-foreground">Send</Text>
            )}
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </>
  );
}
