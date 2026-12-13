import React from "react";
import { View, Text, FlatList, Pressable, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCart } from "../contexts/CartContext";

export default function CartScreen({ navigation }: any) {
  const cart = useCart();
  const isEmpty = cart.items.length === 0;

  return (
    <SafeAreaView className="flex-1 bg-zinc-100" edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />

      {/* Header */}
      <View className="px-5 pt-4 pb-4">
        <Text
          className="text-[32px] font-extrabold text-zinc-950"
          style={{ letterSpacing: -0.8, lineHeight: 38 }}
        >
          Your cart
        </Text>
        <Text className="text-sm text-zinc-500 mt-1.5">
          {cart.count} {cart.count === 1 ? "item" : "items"}
        </Text>
      </View>

      <FlatList
        data={cart.items}
        keyExtractor={(p, index) => `${p.code}-${index}`}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        renderItem={({ item }) => (
          <View
            className="bg-white rounded-[28px] p-5 mb-4"
            style={{
              shadowColor: "#18181b",
              shadowOpacity: 0.1,
              shadowRadius: 18,
              shadowOffset: { width: 0, height: 8 },
              elevation: 4,
            }}
          >
            {/* Top row: code chip + remove button */}
            <View className="flex-row items-center justify-between mb-3">
              <View className="bg-zinc-100 rounded-full px-3 py-1">
                <Text className="text-zinc-600 text-xs font-semibold">
                  Code {item.code}
                </Text>
              </View>

              <Pressable
                onPress={() => cart.remove(item.code)}
                accessibilityRole="button"
                accessibilityLabel={`Remove ${item.name} from cart`}
                hitSlop={10}
                className="w-9 h-9 rounded-full bg-red-50 items-center justify-center active:bg-red-100"
              >
                <Text className="text-red-600 text-lg font-bold" style={{ marginTop: -1 }}>
                  ✕
                </Text>
              </Pressable>
            </View>

            <Text
              className="text-lg font-bold text-zinc-900 leading-6"
              style={{ letterSpacing: -0.2 }}
              numberOfLines={2}
            >
              {item.name}
            </Text>
            <Text className="text-sm text-zinc-500 mt-1">
              NPR {item.price.toLocaleString()} each
            </Text>

            <View className="h-px bg-zinc-100 my-4" />

            <View className="flex-row items-center justify-between">
              {/* Quantity stepper */}
              <View className="flex-row items-center bg-zinc-100 rounded-full p-1">
                <Pressable
                  onPress={() => cart.setQty(item.code, item.quantity - 1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Decrease quantity of ${item.name}`}
                  className="w-11 h-11 rounded-full bg-white items-center justify-center active:bg-zinc-200"
                >
                  <Text className="text-2xl text-zinc-800" style={{ marginTop: -2 }}>
                    −
                  </Text>
                </Pressable>
                <Text className="w-10 text-center text-lg font-extrabold text-zinc-900">
                  {item.quantity}
                </Text>
                <Pressable
                  onPress={() => cart.setQty(item.code, item.quantity + 1)}
                  accessibilityRole="button"
                  accessibilityLabel={`Increase quantity of ${item.name}`}
                  className="w-11 h-11 rounded-full bg-red-600 items-center justify-center active:bg-red-700"
                >
                  <Text className="text-2xl text-white" style={{ marginTop: -2 }}>
                    +
                  </Text>
                </Pressable>
              </View>

              {/* Line total */}
              <View className="items-end">
                <Text className="text-xs text-zinc-400 font-medium">Total</Text>
                <Text
                  className="text-xl font-extrabold text-zinc-900 mt-0.5"
                  style={{ letterSpacing: -0.4 }}
                >
                  NPR {(item.price * item.quantity).toLocaleString()}
                </Text>
              </View>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center mt-20 px-8">
            <View className="w-24 h-24 rounded-full bg-white items-center justify-center mb-5">
              <Text className="text-5xl">🛒</Text>
            </View>
            <Text className="text-zinc-900 text-xl font-extrabold">
              Your cart is empty
            </Text>
            <Text className="text-zinc-500 text-center mt-2 leading-6">
              Add parts from a category and they will show up here.
            </Text>
          </View>
        }
      />

      {/* Summary + checkout */}
      <SafeAreaView
        edges={["bottom"]}
        className="bg-white rounded-t-[32px] px-5 pt-5"
        style={{
          shadowColor: "#18181b",
          shadowOpacity: 0.1,
          shadowRadius: 20,
          shadowOffset: { width: 0, height: -6 },
          elevation: 12,
        }}
      >
        <View className="flex-row items-end justify-between mb-4">
          <Text className="text-zinc-500 text-base">Subtotal</Text>
          <Text
            className="text-2xl font-extrabold text-zinc-900"
            style={{ letterSpacing: -0.6 }}
          >
            NPR {cart.subtotal.toLocaleString()}
          </Text>
        </View>

        <Pressable
          disabled={isEmpty}
          onPress={() => navigation.navigate("Checkout")}
          accessibilityRole="button"
          accessibilityLabel="Checkout"
          accessibilityState={{ disabled: isEmpty }}
          className={`h-16 rounded-full items-center justify-center mb-3 ${
            isEmpty ? "bg-zinc-200" : "bg-red-600 active:bg-red-700"
          }`}
          style={
            isEmpty
              ? undefined
              : {
                  shadowColor: "#dc2626",
                  shadowOpacity: 0.35,
                  shadowRadius: 14,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 8,
                }
          }
        >
          <Text
            className={`text-lg font-bold ${
              isEmpty ? "text-zinc-400" : "text-white"
            }`}
          >
            Checkout
          </Text>
        </Pressable>
      </SafeAreaView>
    </SafeAreaView>
  );
}