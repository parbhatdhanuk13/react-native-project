import React from "react";
import { View, Text, Pressable, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Landing({ navigation }: any) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f8fafc" }}>
      <StatusBar barStyle="dark-content" />
      <View className="flex-1 px-6 justify-between">
        <View className="flex-row items-center mt-6">
          <View className="w-9 h-9 rounded-xl bg-amber-500 items-center justify-center mr-2">
            <Text className="text-white font-extrabold text-base">G</Text>
          </View>
          <Text className="text-slate-900 text-base font-bold tracking-wide">
            Garage Parts
          </Text>
        </View>

        <View>
          <View className="flex-row mb-8">
            {["🔩", "⚙️", "⛓️", "⚡", "🛢️"].map((icon, i) => (
              <View
                key={icon}
                className={`w-14 h-14 rounded-2xl items-center justify-center mr-3 border ${
                  i === 2 ? "bg-amber-500 border-amber-500" : "bg-white border-slate-200"
                }`}
              >
                <Text className="text-2xl">{icon}</Text>
              </View>
            ))}
          </View>

          <View className="self-start bg-amber-50 border border-amber-200 rounded-full px-3 py-1 mb-5">
            <Text className="text-amber-700 text-xs font-semibold tracking-wide">
              10,000+ parts in stock
            </Text>
          </View>

          <Text className="text-slate-900 text-4xl font-extrabold leading-tight">
            Find all your{"\n"}engine parts
          </Text>
          <Text className="text-slate-600 text-base mt-4 leading-6">
            Pistons, filters, belts, gaskets and more. Search any part for any engine and order it from your phone.
          </Text>
        </View>

        <View className="mb-6">
          <Pressable
            onPress={() => navigation.navigate("Category", { categoryId: 27 })}
            className="bg-amber-500 rounded-2xl py-5 items-center active:bg-amber-600"
          >
            <Text className="text-white text-lg font-bold">View all parts</Text>
          </Pressable>
          <View className="flex-row items-center justify-center mt-4">
            <View className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2" />
            <Text className="text-slate-500 text-sm">Trusted by garages & mechanics</Text>
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}