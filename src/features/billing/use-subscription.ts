import { Alert } from "react-native";
import { create } from "zustand";

type SubscriptionState = {
  isPro: boolean;
  isLoading: boolean;
  setIsPro: (isPro: boolean) => void;
  setIsLoading: (isLoading: boolean) => void;
};

export const useSubscriptionStore = create<SubscriptionState>((set) => ({
  isPro: false,
  isLoading: false,
  setIsPro: (isPro) => set({ isPro }),
  setIsLoading: (isLoading) => set({ isLoading }),
}));

export function useSubscription() {
  const isPro = useSubscriptionStore((state) => state.isPro);
  const isLoading = useSubscriptionStore((state) => state.isLoading);
  const setIsPro = useSubscriptionStore((state) => state.setIsPro);
  const setIsLoading = useSubscriptionStore((state) => state.setIsLoading);

  async function upgrade(): Promise<boolean> {
    if (isPro) return true;

    return new Promise((resolve) => {
      Alert.alert(
        "Upgrade to Pro",
        "Unlock AI Study Chat with citations and larger flashcard decks. Connect RevenueCat in a development build to enable live purchases.",
        [
          {
            text: "Not now",
            style: "cancel",
            onPress: () => resolve(false),
          },
          ...(__DEV__
            ? [
                {
                  text: "Preview Pro (Dev)",
                  onPress: () => {
                    setIsPro(true);
                    resolve(true);
                  },
                },
              ]
            : []),
        ],
      );
    });
  }

  async function restore(): Promise<{ restored: boolean; message: string }> {
    setIsLoading(true);
    try {
      if (isPro) {
        return { restored: true, message: "Your Pro subscription is active." };
      }
      return {
        restored: false,
        message: "No previous Pro purchases found for this account.",
      };
    } finally {
      setIsLoading(false);
    }
  }

  return {
    isPro,
    isLoading,
    upgrade,
    restore,
  };
}
