import { useEffect } from "react";
import { Pressable, Text, View } from "react-native";
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";

type FlashcardCardProps = {
  front: string;
  back: string;
  flipped: boolean;
  onFlip: () => void;
};

export function FlashcardCard({
  front,
  back,
  flipped,
  onFlip,
}: FlashcardCardProps) {
  const rotation = useSharedValue(flipped ? 180 : 0);

  useEffect(() => {
    rotation.value = withTiming(flipped ? 180 : 0, { duration: 280 });
  }, [flipped, rotation]);

  const frontStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(rotation.value, [0, 180], [0, 180]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }],
      opacity: rotation.value < 90 ? 1 : 0,
    };
  });

  const backStyle = useAnimatedStyle(() => {
    const rotateY = interpolate(rotation.value, [0, 180], [180, 360]);
    return {
      transform: [{ perspective: 1000 }, { rotateY: `${rotateY}deg` }],
      opacity: rotation.value >= 90 ? 1 : 0,
    };
  });

  return (
    <Pressable
      onPress={onFlip}
      accessibilityRole="button"
      accessibilityLabel={
        flipped ? "Flashcard answer, tap to show question" : "Flashcard question, tap to reveal answer"
      }
      className="min-h-72 w-full"
    >
      <View className="relative min-h-72 w-full">
        <Animated.View
          style={[
            frontStyle,
            { backfaceVisibility: "hidden" },
          ]}
          className="absolute inset-0 justify-between rounded-3xl border border-border bg-card p-6"
        >
          <View className="flex-row items-center justify-between">
            <View className="rounded-full bg-input px-3 py-1">
              <Text className="text-xs font-medium text-muted">Question</Text>
            </View>
            <Text className="text-xs text-muted">Tap to flip</Text>
          </View>

          <View className="flex-1 items-center justify-center py-4">
            <Text
              selectable
              className="text-center text-xl font-semibold leading-8 text-foreground"
            >
              {front}
            </Text>
          </View>

          <View className="items-center">
            <Text className="text-xs font-medium text-primary">
              Tap card to reveal answer
            </Text>
          </View>
        </Animated.View>

        <Animated.View
          style={[
            backStyle,
            { backfaceVisibility: "hidden" },
          ]}
          className="absolute inset-0 justify-between rounded-3xl border border-primary/40 bg-card p-6"
        >
          <View className="flex-row items-center justify-between">
            <View className="rounded-full bg-primary/20 px-3 py-1">
              <Text className="text-xs font-medium text-primary">Answer</Text>
            </View>
            <Text className="text-xs text-muted">Tap to flip</Text>
          </View>

          <View className="flex-1 items-center justify-center py-4">
            <Text
              selectable
              className="text-center text-lg leading-7 text-foreground"
            >
              {back}
            </Text>
          </View>

          <View className="items-center">
            <Text className="text-xs text-muted">
              Tap card to show question
            </Text>
          </View>
        </Animated.View>
      </View>
    </Pressable>
  );
}
