import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Stack, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  RefreshControl,
  ScrollView,
  Text,
  View,
} from "react-native";

import { EmptyState } from "@/components/empty-state";
import { FlashcardCard } from "@/components/flashcard-card";
import { useSubscription } from "@/features/billing/use-subscription";
import {
  studySetKeys,
  useLatestFlashcardDeck,
  useStudySet,
} from "@/features/study-sets/query";
import { generateFlashcards } from "@/lib/api-client";
import { FREE_FLASHCARD_LIMIT, PRO_FLASHCARD_COUNT } from "@/lib/billing";

export default function FlashcardsScreen() {
  const { studySetId } = useLocalSearchParams<{ studySetId: string }>();
  const queryClient = useQueryClient();

  const { isPro, upgrade } = useSubscription();
  const { data: studySet } = useStudySet(studySetId);
  const {
    data: deckData,
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useLatestFlashcardDeck(studySetId);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const targetCount = isPro ? PRO_FLASHCARD_COUNT : FREE_FLASHCARD_LIMIT;

  const generateMutation = useMutation({
    mutationFn: () => generateFlashcards(studySetId, targetCount),
    onSuccess: () => {
      setCurrentIndex(0);
      setFlipped(false);
      queryClient.invalidateQueries({
        queryKey: studySetKeys.flashcards(studySetId),
      });
    },
  });

  const allCards = deckData?.cards ?? [];
  const visibleCards = isPro
    ? allCards
    : allCards.slice(0, FREE_FLASHCARD_LIMIT);
  const total = visibleCards.length;
  const safeIndex = total > 0 ? Math.min(currentIndex, total - 1) : 0;
  const activeCard = visibleCards[safeIndex];
  const progressPercent = total > 0 ? ((safeIndex + 1) / total) * 100 : 0;

  function goToIndex(nextIndex: number) {
    setFlipped(false);
    setCurrentIndex(nextIndex);
  }

  const errorMessage =
    generateMutation.error?.message ?? error?.message ?? null;

  return (
    <>
      <Stack.Screen
        options={{
          title: studySet ? `${studySet.title} · Flashcards` : "Flashcards",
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
              <Text
                className="text-lg font-semibold text-foreground"
                numberOfLines={1}
              >
                {deckData?.deck.title ?? "Flashcards"}
              </Text>
              <Text className="text-xs text-muted">
                {total > 0
                  ? `Card ${safeIndex + 1} of ${total}`
                  : `Generate up to ${targetCount} flashcards`}
              </Text>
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
                  {total > 0 ? "Regenerate" : "Generate"}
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

          {generateMutation.isPending && total === 0 ? (
            <View className="items-center gap-3 rounded-2xl border border-border bg-card px-6 py-12">
              <ActivityIndicator color="#ffc799" />
              <Text className="text-sm text-muted">
                Generating your flashcard deck...
              </Text>
            </View>
          ) : activeCard ? (
            <View className="gap-5">
              <View className="h-2 w-full overflow-hidden rounded-full bg-input">
                <View
                  className="h-full rounded-full bg-primary"
                  style={{ width: `${progressPercent}%` }}
                />
              </View>

              <FlashcardCard
                key={activeCard.id}
                front={activeCard.front}
                back={activeCard.back}
                flipped={flipped}
                onFlip={() => setFlipped((prev) => !prev)}
              />

              <View className="flex-row items-center gap-3">
                <Pressable
                  disabled={safeIndex === 0}
                  onPress={() => goToIndex(safeIndex - 1)}
                  className="flex-1 items-center rounded-xl border border-border bg-card px-4 py-3 disabled:opacity-40"
                >
                  <Text className="font-medium text-foreground">Previous</Text>
                </Pressable>

                <Pressable
                  onPress={() => setFlipped((prev) => !prev)}
                  className="items-center rounded-xl border border-border bg-input px-4 py-3"
                >
                  <Text className="font-medium text-primary">Flip</Text>
                </Pressable>

                {safeIndex < total - 1 ? (
                  <Pressable
                    onPress={() => goToIndex(safeIndex + 1)}
                    className="flex-1 items-center rounded-xl bg-primary px-4 py-3"
                  >
                    <Text className="font-semibold text-primary-foreground">
                      Next
                    </Text>
                  </Pressable>
                ) : (
                  <Pressable
                    onPress={() => goToIndex(0)}
                    className="flex-1 items-center rounded-xl bg-primary px-4 py-3"
                  >
                    <Text className="font-semibold text-primary-foreground">
                      Restart
                    </Text>
                  </Pressable>
                )}
              </View>
            </View>
          ) : (
            <EmptyState
              title="No flashcards yet"
              description="Tap Generate to turn your study materials into interactive Q&A flashcards."
            />
          )}

          {!isPro ? (
            <View className="flex-row items-center justify-between gap-3 rounded-2xl border border-border bg-card p-4">
              <View className="flex-1 gap-0.5">
                <Text className="text-sm font-medium text-foreground">
                  Free plan limit: {FREE_FLASHCARD_LIMIT} cards
                </Text>
                <Text className="text-xs text-muted">
                  Upgrade to Pro for decks up to {PRO_FLASHCARD_COUNT}+ cards.
                </Text>
              </View>
              <Pressable
                onPress={() => void upgrade()}
                className="rounded-xl bg-primary px-3.5 py-2"
              >
                <Text className="text-xs font-semibold text-primary-foreground">
                  Upgrade
                </Text>
              </Pressable>
            </View>
          ) : null}
        </ScrollView>
      )}
    </>
  );
}
