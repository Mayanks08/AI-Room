import { Text, View } from "react-native";

import { MarkdownContent } from "@/components/markdown-content";
import type { Message } from "@/features/study-sets/query";

type ChatBubbleProps = {
  message: Message;
};

function getSourceCount(metadata: Record<string, unknown> | null): number {
  if (!metadata || !Array.isArray(metadata.sources)) return 0;
  return metadata.sources.length;
}

export function ChatBubble({ message }: ChatBubbleProps) {
  const isUser = message.role === "user";
  const sourceCount = getSourceCount(message.metadata);

  if (isUser) {
    return (
      <View className="items-end">
        <View className="max-w-[85%] rounded-2xl rounded-br-sm bg-primary px-4 py-3">
          <Text
            selectable
            className="text-base leading-6 text-primary-foreground"
          >
            {message.content}
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View className="items-start">
      <View className="max-w-[92%] gap-2 rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3.5">
        <MarkdownContent content={message.content} />
        {sourceCount > 0 ? (
          <View className="mt-1 self-start rounded-full bg-input px-2.5 py-1">
            <Text className="text-xs text-muted">
              Grounded in {sourceCount}{" "}
              {sourceCount === 1 ? "source excerpt" : "source excerpts"}
            </Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}
