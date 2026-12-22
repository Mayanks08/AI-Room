import { Fragment } from "react";
import { Text, View } from "react-native";

type MarkdownContentProps = {
  content: string;
};

type InlineSegment = {
  type: "text" | "bold" | "code" | "italic";
  value: string;
};

function parseInline(text: string): InlineSegment[] {
  const segments: InlineSegment[] = [];
  const pattern = /(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        value: text.slice(lastIndex, match.index),
      });
    }

    const token = match[0];
    if (token.startsWith("**") && token.endsWith("**")) {
      segments.push({ type: "bold", value: token.slice(2, -2) });
    } else if (token.startsWith("`") && token.endsWith("`")) {
      segments.push({ type: "code", value: token.slice(1, -1) });
    } else if (token.startsWith("*") && token.endsWith("*")) {
      segments.push({ type: "italic", value: token.slice(1, -1) });
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    segments.push({ type: "text", value: text.slice(lastIndex) });
  }

  return segments;
}

function InlineText({
  text,
  className = "text-base leading-6 text-foreground",
}: {
  text: string;
  className?: string;
}) {
  const segments = parseInline(text);

  return (
    <Text selectable className={className}>
      {segments.map((segment, index) => {
        if (segment.type === "bold") {
          return (
            <Text key={index} className="font-semibold text-foreground">
              {segment.value}
            </Text>
          );
        }
        if (segment.type === "italic") {
          return (
            <Text key={index} className="italic text-foreground">
              {segment.value}
            </Text>
          );
        }
        if (segment.type === "code") {
          return (
            <Text
              key={index}
              className="rounded bg-input font-mono text-sm text-primary"
            >
              {` ${segment.value} `}
            </Text>
          );
        }
        return <Fragment key={index}>{segment.value}</Fragment>;
      })}
    </Text>
  );
}

export function MarkdownContent({ content }: MarkdownContentProps) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");

  return (
    <View className="gap-2.5">
      {lines.map((rawLine, index) => {
        const line = rawLine.trim();
        if (!line) {
          return <View key={index} className="h-1" />;
        }

        if (/^---+$/.test(line) || /^\*\*\*+$/.test(line)) {
          return <View key={index} className="my-1 h-px bg-border" />;
        }

        const h1 = line.match(/^#\s+(.+)/);
        if (h1) {
          return (
            <InlineText
              key={index}
              text={h1[1]}
              className="mt-2 text-2xl font-bold text-foreground"
            />
          );
        }

        const h2 = line.match(/^##\s+(.+)/);
        if (h2) {
          return (
            <InlineText
              key={index}
              text={h2[1]}
              className="mt-2 text-xl font-semibold text-foreground"
            />
          );
        }

        const h3 = line.match(/^###\s+(.+)/);
        if (h3) {
          return (
            <InlineText
              key={index}
              text={h3[1]}
              className="mt-1 text-lg font-semibold text-primary"
            />
          );
        }

        const quote = line.match(/^>\s+(.+)/);
        if (quote) {
          return (
            <View
              key={index}
              className="border-l-2 border-primary pl-3 py-0.5"
            >
              <InlineText
                text={quote[1]}
                className="text-sm leading-6 text-muted"
              />
            </View>
          );
        }

        const bullet = line.match(/^[-*•]\s+(.+)/);
        if (bullet) {
          return (
            <View key={index} className="flex-row items-start gap-2.5 pl-1">
              <Text className="mt-0.5 text-base font-bold text-primary">•</Text>
              <View className="flex-1">
                <InlineText text={bullet[1]} />
              </View>
            </View>
          );
        }

        const numbered = line.match(/^(\d+)\.\s+(.+)/);
        if (numbered) {
          return (
            <View key={index} className="flex-row items-start gap-2.5 pl-1">
              <Text className="min-w-5 text-base font-semibold text-primary">
                {numbered[1]}.
              </Text>
              <View className="flex-1">
                <InlineText text={numbered[2]} />
              </View>
            </View>
          );
        }

        return <InlineText key={index} text={line} />;
      })}
    </View>
  );
}
