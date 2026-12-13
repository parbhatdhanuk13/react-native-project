import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  Pressable,
  Alert,
  ActivityIndicator,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";
import { useCart } from "../contexts/CartContext";
import { OrderResponse } from "../types/types";

const CARD_SHADOW = {
  shadowColor: "#18181b",
  shadowOpacity: 0.1,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
} as const;

export default function CheckoutScreen({ navigation }: any) {
  const cart = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [result, setResult] = useState<
    | { type: "success"; order: OrderResponse }
    | { type: "error"; message: string }
    | null
  >(null);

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
      setResult({ type: "success", order });
    } catch (e: any) {
      setResult({
        type: "error",
        message: e?.response?.data?.message ?? e.message ?? "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  if (result?.type === "success") {
    const { order } = result;
    return (
      <SafeAreaView className="flex-1 bg-zinc-100">
        <StatusBar barStyle="dark-content" />
        <View className="flex-1 px-5 justify-center">
          <View className="items-center mb-8">
            <View className="w-32 h-32 rounded-full bg-emerald-100 items-center justify-center mb-6">
              <View
                className="w-20 h-20 rounded-full bg-emerald-500 items-center justify-center"
                style={{
                  shadowColor: "#10b981",
                  shadowOpacity: 0.45,
                  shadowRadius: 18,
                  shadowOffset: { width: 0, height: 8 },
                  elevation: 8,
                }}
              >
                <Text className="text-white text-4xl font-extrabold">✓</Text>
              </View>
            </View>
            <Text
              className="text-[32px] font-extrabold text-zinc-950 text-center"
              style={{ letterSpacing: -0.8, lineHeight: 38 }}
            >
              Order placed!
            </Text>
            <Text className="text-zinc-500 text-base text-center mt-2 leading-6 px-4">
              Thank you{name.trim() ? `, ${name.trim()}` : ""}. We have received
              your order and will contact you soon.
            </Text>
          </View>

          <View className="bg-white rounded-[28px] p-5" style={CARD_SHADOW}>
            <View className="flex-row items-center justify-between">
              <Text className="text-zinc-500 text-base">Order number</Text>
              <Text className="text-zinc-900 text-base font-extrabold">
                {order.orderNumber}
              </Text>
            </View>
            <View className="h-px bg-zinc-100 my-4" />
            <View className="flex-row items-center justify-between">
              <Text className="text-zinc-500 text-base">Phone</Text>
              <Text className="text-zinc-900 text-base font-semibold">
                {phone.trim()}
              </Text>
            </View>
            <View className="h-px bg-zinc-100 my-4" />
            <View className="flex-row items-end justify-between">
              <Text className="text-zinc-500 text-base">Total</Text>
              <Text
                className="text-2xl font-extrabold text-zinc-900"
                style={{ letterSpacing: -0.6 }}
              >
                NPR {order.total.toLocaleString()}
              </Text>
            </View>
          </View>
        </View>

        <View className="px-5 pb-4">
          <Pressable
            onPress={() => navigation.popToTop()}
            accessibilityRole="button"
            accessibilityLabel="Continue shopping"
            className="h-16 rounded-full bg-red-600 items-center justify-center active:bg-red-700"
            style={{
              shadowColor: "#dc2626",
              shadowOpacity: 0.35,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
            }}
          >
            <Text className="text-white font-bold text-lg">Continue shopping</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (result?.type === "error") {
    return (
      <SafeAreaView className="flex-1 bg-zinc-100">
        <StatusBar barStyle="dark-content" />
        <View className="flex-1 px-5 justify-center">
          <View className="items-center mb-8">
            <View className="w-32 h-32 rounded-full bg-red-100 items-center justify-center mb-6">
              <View className="w-20 h-20 rounded-full bg-red-600 items-center justify-center">
                <Text className="text-white text-4xl font-extrabold">!</Text>
              </View>
            </View>
            <Text
              className="text-[32px] font-extrabold text-zinc-950 text-center"
              style={{ letterSpacing: -0.8, lineHeight: 38 }}
            >
              Order not placed
            </Text>
            <Text className="text-zinc-500 text-base text-center mt-2 leading-6 px-4">
              Your order did not go through. Your cart and details are saved,
              so you can try again.
            </Text>
          </View>

          <View className="bg-white rounded-[28px] p-5" style={CARD_SHADOW}>
            <Text className="text-zinc-400 text-xs font-medium mb-1.5">
              What happened
            </Text>
            <Text className="text-zinc-900 text-base font-semibold leading-6">
              {result.message}
            </Text>
          </View>
        </View>

        <View className="px-5 pb-4">
          <Pressable
            onPress={() => setResult(null)}
            accessibilityRole="button"
            accessibilityLabel="Try again"
            className="h-16 rounded-full bg-red-600 items-center justify-center active:bg-red-700 mb-3"
            style={{
              shadowColor: "#dc2626",
              shadowOpacity: 0.35,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
            }}
          >
            <Text className="text-white font-bold text-lg">Try again</Text>
          </Pressable>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Back to cart"
            className="h-14 rounded-full bg-zinc-200 items-center justify-center active:bg-zinc-300"
          >
            <Text className="text-zinc-800 font-bold text-base">Back to cart</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const inputClass = (key: string) =>
    `bg-white rounded-2xl px-4 text-base text-zinc-900 border-2 ${
      focused === key ? "border-red-600" : "border-zinc-200"
    }`;

  return (
    <SafeAreaView className="flex-1 bg-zinc-100" edges={["top", "left", "right"]}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
        >
          {/* Header */}
          <View className="pt-4 pb-5">
            <Text
              className="text-[32px] font-extrabold text-zinc-950"
              style={{ letterSpacing: -0.8, lineHeight: 38 }}
            >
              Checkout
            </Text>
            <Text className="text-sm text-zinc-500 mt-1.5">
              Enter your details to place the order.
            </Text>
          </View>

          {/* Details card */}
          <View className="bg-white rounded-[28px] p-5 mb-4" style={CARD_SHADOW}>
            <Text className="text-lg font-extrabold text-zinc-900 mb-4">
              Your details
            </Text>

            {[
              {
                label: "Full name",
                value: name,
                set: setName,
                kb: "default" as const,
                cap: "words" as const,
                ph: "Your name",
              },
              {
                label: "Email",
                value: email,
                set: setEmail,
                kb: "email-address" as const,
                cap: "none" as const,
                ph: "you@example.com",
              },
              {
                label: "Phone",
                value: phone,
                set: setPhone,
                kb: "phone-pad" as const,
                cap: "none" as const,
                ph: "98XXXXXXXX",
              },
            ].map((f) => (
              <View key={f.label} className="mb-4">
                <Text className="text-sm font-semibold text-zinc-700 mb-2">
                  {f.label} <Text className="text-red-600">*</Text>
                </Text>
                <TextInput
                  value={f.value}
                  onChangeText={f.set}
                  keyboardType={f.kb}
                  autoCapitalize={f.cap}
                  placeholder={f.ph}
                  placeholderTextColor="#a1a1aa"
                  onFocus={() => setFocused(f.label)}
                  onBlur={() => setFocused(null)}
                  className={inputClass(f.label)}
                  style={{ height: 56 }}
                />
              </View>
            ))}

            <View>
              <Text className="text-sm font-semibold text-zinc-700 mb-2">
                Note <Text className="text-zinc-400 font-normal">(optional)</Text>
              </Text>
              <TextInput
                value={note}
                onChangeText={setNote}
                multiline
                placeholder="Anything we should know?"
                placeholderTextColor="#a1a1aa"
                onFocus={() => setFocused("note")}
                onBlur={() => setFocused(null)}
                textAlignVertical="top"
                className={`${inputClass("note")} py-3.5`}
                style={{ minHeight: 96 }}
              />
            </View>
          </View>

          {/* Order summary */}
          <View className="bg-white rounded-[28px] p-5" style={CARD_SHADOW}>
            <View className="flex-row items-center justify-between mb-4">
              <Text className="text-lg font-extrabold text-zinc-900">
                Order summary
              </Text>
              <View className="bg-zinc-100 rounded-full px-3 py-1">
                <Text className="text-zinc-600 text-xs font-semibold">
                  {cart.items.length} {cart.items.length === 1 ? "part" : "parts"}
                </Text>
              </View>
            </View>

            {cart.items.map((i) => (
              <View key={i.code} className="flex-row items-start justify-between mb-3">
                <View className="flex-1 mr-3">
                  <Text className="text-zinc-900 font-semibold" numberOfLines={1}>
                    {i.name}
                  </Text>
                  <Text className="text-zinc-500 text-xs mt-0.5">
                    Qty {i.quantity}
                  </Text>
                </View>
                <Text className="text-zinc-900 font-bold">
                  NPR {(i.price * i.quantity).toLocaleString()}
                </Text>
              </View>
            ))}

            <View className="h-px bg-zinc-100 my-2" />

            <View className="flex-row items-end justify-between pt-2">
              <Text className="text-zinc-500 text-base">Total</Text>
              <Text
                className="text-2xl font-extrabold text-zinc-900"
                style={{ letterSpacing: -0.6 }}
              >
                NPR {cart.subtotal.toLocaleString()}
              </Text>
            </View>
          </View>
        </ScrollView>

        {/* Action bar */}
        <SafeAreaView
          edges={["bottom"]}
          className="bg-white rounded-t-[32px] px-5 pt-4"
          style={{
            shadowColor: "#18181b",
            shadowOpacity: 0.1,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: -6 },
            elevation: 12,
          }}
        >
          <Pressable
            onPress={submit}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Place order"
            accessibilityState={{ disabled: loading, busy: loading }}
            className={`h-16 rounded-full items-center justify-center mb-3 ${
              loading ? "bg-red-400" : "bg-red-600 active:bg-red-700"
            }`}
            style={{
              shadowColor: "#dc2626",
              shadowOpacity: loading ? 0 : 0.35,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 8 },
              elevation: loading ? 0 : 8,
            }}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text className="text-white font-bold text-lg">Place order</Text>
            )}
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}