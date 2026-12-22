import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

import { EmptyState } from "@/components/empty-state";
import { MarkdownContent } from "@/components/markdown-content";
import {
  studySetKeys,
  useLatestSummary,
  useStudySet,
} from "@/features/study-sets/query";
import { generateSummary } from "@/lib/api-client";

export default function SummaryScreen() {
  const { studySetId } = useLocalSearchParams<{ studySetId: string }>();
  const queryClient = useQueryClient();

  const { data: studySet } = useStudySet(studySetId);
  const {
    data: summary,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useLatestSummary(studySetId);

  const generateMutation = useMutation({
    mutationFn: () => generateSummary(studySetId),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: studySetKeys.summary(studySetId),
      });
    },
  });

  const errorMessage =
    generateMutation.error?.message ?? error?.message ?? null;

  return (
    <>
      <Stack.Screen
        options={{
          title: studySet ? `${studySet.title} · Summary` : "Summary",
        }}
      />
      {isLoading ? (
        <View className="flex-1 items-center justify-center bg-background">
          <ActivityIndicator color="#ffc799" />
        </View>
      ) : (
        <ScrollView
          className="flex-1 bg-background"
          contentContainerClassName="gap-5 p-6"
          contentInsetAdjustmentBehavior="automatic"
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#ffc799"
            />
          }
        >
          <View className="flex-row items-center justify-between gap-3">
            <View className="min-w-0 flex-1 gap-1">
              <Text className="text-lg font-semibold text-foreground">
                Study Summary
              </Text>
              {summary?.created_at ? (
                <Text className="text-xs text-muted">
                  Updated {new Date(summary.created_at).toLocaleDateString()}
                </Text>
              ) : (
                <Text className="text-xs text-muted">
                  AI-generated key concepts from your sources
                </Text>
              )}
            </View>

            <Pressable
              disabled={generateMutation.isPending}
              onPress={() => generateMutation.mutate()}
              className="items-center rounded-xl bg-primary px-4 py-2.5 disabled:opacity-50"
            >
              {generateMutation.isPending ? (
                <ActivityIndicator color="#101010" size="small" />
              ) : (
                <Text className="text-sm font-semibold text-primary-foreground">
                  {summary ? "Regenerate" : "Generate"}
                </Text>
              )}
            </Pressable>
          </View>

          {errorMessage ? (
            <View className="rounded-xl border border-danger/40 bg-danger/10 p-4">
              <Text selectable className="text-sm text-danger">
                {errorMessage}
              </Text>
            </View>
          ) : null}

          {generateMutation.isPending && !summary ? (
            <View className="items-center gap-3 rounded-2xl border border-border bg-card px-6 py-12">
              <ActivityIndicator color="#ffc799" />
              <Text className="text-sm text-muted">
                Reading your sources and writing a summary...
              </Text>
            </View>
          ) : summary ? (
            <View className="rounded-2xl border border-border bg-card p-5">
              <MarkdownContent content={summary.content} />
            </View>
          ) : (
            <EmptyState
              title="No summary yet"
              description="Tap Generate to build a structured summary from your processed sources."
            />
          )}
        </ScrollView>
      )}
    </>
  );
}
