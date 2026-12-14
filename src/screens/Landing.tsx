import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  StatusBar,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";

const FEATURES = [
  { icon: "📦", title: "10,000+", subtitle: "Parts in stock" },
  { icon: "🔍", title: "Smart search", subtitle: "By part or engine" },
  { icon: "📱", title: "Easy ordering", subtitle: "From your phone" },
];

const SOFT_SHADOW = {
  shadowColor: "#18181b",
  shadowOpacity: 0.1,
  shadowRadius: 16,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
} as const;

export default function Landing({ navigation }: any) {
  const [rootId, setRootId] = useState<number | null>(null);
  const [rootLoading, setRootLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/root-category");
        if (res.data.success && res.data.data?.id) {
          setRootId(res.data.data.id);
        }
      } catch (error) {
        console.warn("Failed to load root category:", error);
      } finally {
        setRootLoading(false);
      }
    })();
  }, []);

  const onViewAll = () => {
    if (rootId == null) return;
    navigation.navigate("Category", { categoryId: rootId });
  };

  return (
    <SafeAreaView className="flex-1 bg-zinc-100">
      <StatusBar barStyle="dark-content" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ flexGrow: 1, paddingBottom: 24 }}
      >
        <View className="px-5">
          {/* Brand */}
          <View className="flex-row items-center mt-4 mb-5">
            {/* <View
              className="w-12 h-12 rounded-2xl bg-red-600 items-center justify-center mr-3"
              style={{
                shadowColor: "#dc2626",
                shadowOpacity: 0.35,
                shadowRadius: 10,
                shadowOffset: { width: 0, height: 5 },
                elevation: 6,
              }}
            >
              <Text className="text-2xl">⚙️</Text>
            </View> */}

            <View>
              <Text
                className="text-zinc-900 text-2xl font-extrabold"
                style={{ letterSpacing: -0.4 }}
              >
                Garage Parts
              </Text>
              <Text
                className="text-zinc-400 text-[11px] font-semibold"
                style={{ letterSpacing: 1.2 }}
              >
                ENGINE PARTS STORE
              </Text>
            </View>
          </View>

          {/* Hero */}
          <View
            pointerEvents="none"
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            className="rounded-[36px] overflow-hidden items-center justify-center"
            style={{ height: 280, backgroundColor: "#18181b" }}
          >
            <View className="absolute -top-16 -right-14 w-60 h-60 rounded-full bg-red-600/25" />
            <View className="absolute -bottom-20 -left-14 w-64 h-64 rounded-full bg-zinc-700/50" />
            <View className="absolute w-60 h-60 rounded-full border border-white/10" />
            <View className="absolute w-40 h-40 rounded-full border border-red-500/40" />

            <View
              className="w-28 h-28 rounded-full bg-red-600 items-center justify-center"
              style={{
                shadowColor: "#ef4444",
                shadowOpacity: 0.6,
                shadowRadius: 24,
                shadowOffset: { width: 0, height: 8 },
                elevation: 10,
              }}
            >
              <Text className="text-6xl">⚙️</Text>
            </View>

            <View
              className="absolute top-8 right-8 bg-white rounded-2xl p-3"
              style={{ ...SOFT_SHADOW, transform: [{ rotate: "8deg" }] }}
            >
              <Text className="text-2xl">🔩</Text>
            </View>

            <View
              className="absolute bottom-9 left-8 bg-white rounded-2xl p-3"
              style={{ ...SOFT_SHADOW, transform: [{ rotate: "-8deg" }] }}
            >
              <Text className="text-2xl">🔧</Text>
            </View>

            <View
              className="absolute bottom-8 right-10 bg-white rounded-2xl p-3"
              style={{ ...SOFT_SHADOW, transform: [{ rotate: "6deg" }] }}
            >
              <Text className="text-2xl">🛢️</Text>
            </View>
          </View>

          {/* Heading */}
          <View className="mt-8">
            <Text
              className="text-zinc-950 text-[40px] font-extrabold"
              style={{ lineHeight: 46, letterSpacing: -1.2 }}
            >
              Find any{"\n"}engine parts.
            </Text>

            <Text className="text-zinc-500 text-base mt-3 leading-6">
              Everything your engine needs, all in one place. Find quality
              parts quickly and easily.
            </Text>
          </View>

          {/* Features */}
          <View className="flex-row mt-7" style={{ gap: 10 }}>
            {FEATURES.map((item) => (
              <View
                key={item.title}
                className="flex-1 bg-white rounded-3xl py-4 px-2 items-center"
                style={SOFT_SHADOW}
              >
                <View className="w-11 h-11 rounded-full bg-red-50 items-center justify-center mb-2.5">
                  <Text className="text-xl">{item.icon}</Text>
                </View>

                <Text className="text-zinc-900 font-bold text-sm text-center">
                  {item.title}
                </Text>

                <Text className="text-zinc-500 text-xs text-center mt-1">
                  {item.subtitle}
                </Text>
              </View>
            ))}
          </View>

          {/* CTA */}
          <View className="mt-8">
            <Pressable
              onPress={onViewAll}
              disabled={rootLoading || rootId == null}
              accessibilityRole="button"
              accessibilityLabel="View all parts"
              accessibilityState={{ disabled: rootLoading || rootId == null }}
              className={`rounded-full h-16 pl-7 pr-2.5 flex-row items-center justify-between ${
                rootLoading || rootId == null
                  ? "bg-red-400"
                  : "bg-red-600 active:bg-red-700"
              }`}
              style={{
                shadowColor: "#dc2626",
                shadowOpacity: rootLoading || rootId == null ? 0 : 0.35,
                shadowRadius: 14,
                shadowOffset: { width: 0, height: 8 },
                elevation: rootLoading || rootId == null ? 0 : 8,
              }}
            >
              {rootLoading ? (
                <View className="flex-row items-center">
                  <ActivityIndicator color="#fff" />
                  <Text className="text-white text-lg font-bold ml-3">
                    Loading...
                  </Text>
                </View>
              ) : (
                <Text className="text-white text-lg font-bold">
                  View all parts
                </Text>
              )}
              <View className="w-11 h-11 rounded-full bg-white items-center justify-center">
                <Text
                  className="text-red-600 text-xl font-bold"
                  style={{ marginTop: -6 }}
                >
                  →
                </Text>
              </View>
            </Pressable>

            {!rootLoading && rootId == null && (
              <Text className="text-red-600 text-xs text-center mt-2">
                Could not load categories. Pull to refresh or restart the app.
              </Text>
            )}
          </View>

          {/* Trust */}
          <View className="self-center flex-row items-center bg-white rounded-full px-4 py-2 mt-6">
            <View className="w-2 h-2 rounded-full bg-emerald-500 mr-2" />
            <Text className="text-zinc-600 text-sm font-medium">
              Trusted by garages & mechanics
            </Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}