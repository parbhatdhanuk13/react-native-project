import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  ScrollView,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";
import { useCart } from "../contexts/CartContext";
import { OrderResponse } from "../types/types";

export default function CheckoutScreen({ navigation }: any) {
  const cart = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert("Missing info", "Name, email and phone are required.");
      return;
    }
    setLoading(true);
    try {
      const res = await api.post("/orders", {
        customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
        note: note.trim() || null,
        items: cart.items.map((i) => ({ code: i.code, quantity: i.quantity })),
      });
      if (!res.data.success) throw new Error(res.data.message ?? "Order failed");
      const order: OrderResponse = res.data.data;
      cart.clear();
      Alert.alert(
        "Order placed!",
        `Order ${order.orderNumber}\nTotal: NPR ${order.total.toLocaleString()}`,
        [{ text: "OK", onPress: () => navigation.popToTop() }]
      );
    } catch (e: any) {
      Alert.alert("Failed", e?.response?.data?.message ?? e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text className="text-2xl font-extrabold text-slate-900 mb-4">Checkout</Text>

        {[
          { label: "Full Name", value: name, set: setName, kb: "default" as const, cap: "words" as const },
          { label: "Email", value: email, set: setEmail, kb: "email-address" as const, cap: "none" as const },
          { label: "Phone", value: phone, set: setPhone, kb: "phone-pad" as const, cap: "none" as const },
        ].map((f) => (
          <View key={f.label} className="mb-3">
            <Text className="text-sm font-semibold text-slate-700 mb-1">{f.label}</Text>
            <TextInput
              value={f.value}
              onChangeText={f.set}
              keyboardType={f.kb}
              autoCapitalize={f.cap}
              className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900"
            />
          </View>
        ))}

        <View className="mb-4">
          <Text className="text-sm font-semibold text-slate-700 mb-1">Note (optional)</Text>
          <TextInput
            value={note}
            onChangeText={setNote}
            multiline
            className="bg-white border border-slate-200 rounded-xl px-4 py-3 text-slate-900 min-h-[80px]"
          />
        </View>

        <View className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-5">
          <Text className="font-bold text-slate-900 mb-2">Order summary</Text>
          {cart.items.map((i) => (
            <View key={i.code} className="flex-row justify-between mb-1">
              <Text className="text-slate-700 flex-1 mr-2" numberOfLines={1}>
                {i.name} × {i.quantity}
              </Text>
              <Text className="text-slate-900 font-semibold">
                NPR {(i.price * i.quantity).toLocaleString()}
              </Text>
            </View>
          ))}
          <View className="border-t border-amber-200 mt-2 pt-2 flex-row justify-between">
            <Text className="font-bold text-slate-900">Total</Text>
            <Text className="font-bold text-slate-900">
              NPR {cart.subtotal.toLocaleString()}
            </Text>
          </View>
        </View>

        <Pressable
          onPress={submit}
          disabled={loading}
          className={`py-4 rounded-2xl items-center ${
            loading ? "bg-amber-300" : "bg-amber-500 active:bg-amber-600"
          }`}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text className="text-white font-bold text-base">Place Order</Text>
          )}
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}