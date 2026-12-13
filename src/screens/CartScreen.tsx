import React from "react";
import { View, Text, FlatList, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCart } from "../contexts/CartContext";

export default function CartScreen({ navigation }: any) {
  const cart = useCart();

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="px-5 pt-4 pb-3">
        <Text className="text-2xl font-extrabold text-slate-900">Cart</Text>
        <Text className="text-sm text-slate-500 mt-1">{cart.count} item(s)</Text>
      </View>

      <FlatList
        data={cart.items}
        keyExtractor={(i) => i.code}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-3">
            <Text className="font-bold text-slate-900">{item.name}</Text>
            <Text className="text-xs text-slate-500 mt-1">{item.code}</Text>
            <View className="flex-row items-center justify-between mt-3">
              <View className="flex-row items-center">
                <Pressable
                  onPress={() => cart.setQty(item.code, item.quantity - 1)}
                  className="w-9 h-9 rounded-full bg-white border border-amber-200 items-center justify-center"
                >
                  <Text className="text-lg text-slate-700">−</Text>
                </Pressable>
                <Text className="mx-4 font-bold text-slate-900">{item.quantity}</Text>
                <Pressable
                  onPress={() => cart.setQty(item.code, item.quantity + 1)}
                  className="w-9 h-9 rounded-full bg-amber-400 items-center justify-center"
                >
                  <Text className="text-lg text-white">+</Text>
                </Pressable>
              </View>
              <Text className="font-bold text-slate-900">
                NPR {(item.price * item.quantity).toLocaleString()}
              </Text>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center mt-20">
            <Text className="text-slate-500">Your cart is empty</Text>
          </View>
        }
      />

      <View className="p-5 border-t border-slate-200 bg-white">
        <View className="flex-row justify-between mb-3">
          <Text className="text-slate-700">Subtotal</Text>
          <Text className="font-bold text-slate-900">
            NPR {cart.subtotal.toLocaleString()}
          </Text>
        </View>
        <Pressable
          disabled={cart.items.length === 0}
          onPress={() => navigation.navigate("Checkout")}
          className={`py-4 rounded-2xl items-center ${
            cart.items.length === 0
              ? "bg-slate-300"
              : "bg-amber-500 active:bg-amber-600"
          }`}
        >
          <Text className="text-white font-bold text-base">Checkout</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}