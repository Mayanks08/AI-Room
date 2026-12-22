import { ActivityIndicator, Pressable, Text, View } from "react-native";

import { PRO_FEATURES } from "@/lib/billing";

type SubscriptionCardProps = {
  isPro: boolean;
  isLoading: boolean;
  restoreMessage: string | null;
  onUpgrade: () => void;
  onRestore: () => void;
};

export function SubscriptionCard({
  isPro,
  isLoading,
  restoreMessage,
  onUpgrade,
  onRestore,
}: SubscriptionCardProps) {
  return (
    <View className="gap-4 rounded-2xl border border-border bg-card p-5">
      <View className="flex-row items-center justify-between gap-3">
        <View className="gap-1">
          <Text className="text-sm text-muted">Subscription</Text>
          <Text className="text-lg font-semibold text-foreground">
            {isPro ? "Pro Plan" : "Free Plan"}
          </Text>
        </View>
        <View
          className={`rounded-full px-3 py-1 ${
            isPro ? "bg-primary/20" : "bg-input"
          }`}
        >
          <Text
            className={`text-xs font-semibold ${
              isPro ? "text-primary" : "text-muted"
            }`}
          >
            {isPro ? "Active" : "Free"}
          </Text>
        </View>
      </View>

      <View className="gap-2">
        {PRO_FEATURES.map((feature) => (
          <View key={feature} className="flex-row items-center gap-2">
            <Text className="text-sm font-semibold text-primary">•</Text>
            <Text className="flex-1 text-sm text-muted">{feature}</Text>
          </View>
        ))}
      </View>

      {!isPro ? (
        <Pressable
          disabled={isLoading}
          onPress={onUpgrade}
          className="items-center rounded-xl bg-primary px-4 py-3 disabled:opacity-50"
        >
          <Text className="text-base font-semibold text-primary-foreground">
            Upgrade to Pro
          </Text>
        </Pressable>
      ) : null}

      <Pressable
        disabled={isLoading}
        onPress={onRestore}
        className="items-center rounded-xl border border-border px-4 py-2.5 disabled:opacity-50"
      >
        {isLoading ? (
          <ActivityIndicator color="#ffc799" size="small" />
        ) : (
          <Text className="text-sm font-medium text-foreground">
            Restore purchases
          </Text>
        )}
      </Pressable>

      {restoreMessage ? (
        <Text selectable className="text-xs text-muted">
          {restoreMessage}
        </Text>
      ) : null}
    </View>
  );
}
