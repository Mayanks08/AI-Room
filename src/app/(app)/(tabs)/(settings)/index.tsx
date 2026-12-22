import { useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";

import { SubscriptionCard } from "@/components/subscription-card";
import { signOut, useAuthStore } from "@/features/auth/auth";
import { useSubscription } from "@/features/billing/use-subscription";


export default function SettingsScreen() {
  const email = useAuthStore((state) => state.session?.user.email);
  const { isPro, isLoading: billingLoading, upgrade, restore } = useSubscription();
  const [loading, setLoading] = useState(false);
  const [restoreMessage, setRestoreMessage] = useState<string | null>(null);
  

  async function handleSignOut() {
    setLoading(true);
    try {
      await signOut();
    } finally {
      setLoading(false);
    }
  }

  async function handleUpgrade() {
    setRestoreMessage(null);
    await upgrade();
  }

  async function handleRestore() {
    const result = await restore();
    setRestoreMessage(result.message);
  }


  return (
    <ScrollView
      className="flex-1 bg-background"
      contentContainerClassName="gap-4 p-6"
      contentInsetAdjustmentBehavior="automatic"
    >
      <View className="gap-2 rounded-2xl border border-border bg-card p-5">
        <Text className="text-sm text-muted">Signed in as</Text>
        <Text selectable className="text-base text-foreground">
          {email}
        </Text>
      </View>

      <SubscriptionCard
        isPro={isPro}
        isLoading={billingLoading}
        restoreMessage={restoreMessage}
        onUpgrade={() => void handleUpgrade()}
        onRestore={() => void handleRestore()}
      />

      <Pressable
        disabled={loading}
        onPress={handleSignOut}
        className="items-center rounded-xl border border-border bg-card px-4 py-3"
      >
        {loading ? (
          <ActivityIndicator color="#ffc799" />
        ) : (
          <Text className="text-base font-medium text-primary">Sign out</Text>
        )}
      </Pressable>
    </ScrollView>
  );
}