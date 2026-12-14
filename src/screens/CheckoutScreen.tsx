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
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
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

type ReceiptItem = { code: string; name: string; price: number; quantity: number };
type ReceiptCustomer = { name: string; email: string; phone: string; note: string };

const esc = (v: string) =>
  String(v)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const money = (n: number) => `NPR ${Number(n).toLocaleString()}`;

function buildReceiptHtml(opts: {
  orderNumber: string;
  total: number;
  date: string;
  items: ReceiptItem[];
  customer: ReceiptCustomer;
}) {
  const { orderNumber, total, date, items, customer } = opts;
  const rows = items
    .map(
      (i, idx) => `
      <tr>
        <td class="c">${idx + 1}</td>
        <td><div class="name">${esc(i.name)}</div><div class="code">Code: ${esc(i.code)}</div></td>
        <td class="r">${money(i.price)}</td>
        <td class="c">${i.quantity}</td>
        <td class="r b">${money(i.price * i.quantity)}</td>
      </tr>`
    )
    .join("");

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<style>
  * { box-sizing: border-box; }
  body { font-family: -apple-system, Helvetica, Arial, sans-serif; color: #18181b; margin: 0; padding: 36px; }
  .top { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #dc2626; padding-bottom: 18px; }
  .brand { font-size: 24px; font-weight: 800; letter-spacing: -0.5px; }
  .sub { color: #71717a; font-size: 12px; margin-top: 4px; }
  .title { text-align: right; }
  .title h1 { margin: 0; font-size: 22px; color: #dc2626; }
  .meta { margin-top: 22px; display: flex; gap: 16px; }
  .box { flex: 1; background: #f4f4f5; border-radius: 12px; padding: 14px 16px; }
  .label { font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 0.6px; margin-bottom: 6px; }
  .val { font-size: 14px; line-height: 1.5; }
  table { width: 100%; border-collapse: collapse; margin-top: 26px; }
  th { text-align: left; font-size: 11px; color: #71717a; text-transform: uppercase; letter-spacing: 0.6px; padding: 10px 8px; border-bottom: 2px solid #e4e4e7; }
  td { padding: 12px 8px; border-bottom: 1px solid #e4e4e7; font-size: 13px; vertical-align: top; }
  .c { text-align: center; } .r { text-align: right; } .b { font-weight: 700; }
  .name { font-weight: 600; } .code { color: #71717a; font-size: 11px; margin-top: 2px; }
  .total { margin-top: 24px; padding-top: 16px; border-top: 2px solid #18181b; display: flex; justify-content: space-between; align-items: center; }
  .total .l { font-size: 16px; font-weight: 700; color: #18181b; }
  .total .a { font-size: 20px; font-weight: 800; color: #18181b; }
  .note { margin-top: 22px; font-size: 13px; }
  .foot { margin-top: 40px; text-align: center; color: #71717a; font-size: 12px; }
</style>
</head>
<body>
  <div class="top">
    <div>
      <div class="brand">Garage Parts</div>
      <div class="sub">Engine parts store</div>
    </div>
    <div class="title">
      <h1>ORDER RECEIPT</h1>
      <div class="sub">Order ${esc(orderNumber)}</div>
      <div class="sub">${esc(date)}</div>
    </div>
  </div>

  <div class="meta">
    <div class="box">
      <div class="label">Customer</div>
      <div class="val"><b>${esc(customer.name)}</b><br/>${esc(customer.email)}<br/>${esc(customer.phone)}</div>
    </div>
    <div class="box">
      <div class="label">Order</div>
      <div class="val"><b>${esc(orderNumber)}</b><br/>${items.length} ${items.length === 1 ? "part" : "parts"}</div>
    </div>
  </div>

  <table>
    <thead>
      <tr>
        <th class="c">#</th><th>Part</th><th class="r">Unit price</th><th class="c">Qty</th><th class="r">Amount</th>
      </tr>
    </thead>
    <tbody>${rows}</tbody>
  </table>

  <div class="total">
    <div class="l">Total</div>
    <div class="a">${money(total)}</div>
  </div>

  ${customer.note ? `<div class="note"><b>Note:</b> ${esc(customer.note)}</div>` : ""}

  <div class="foot">Thank you for your order. Keep this receipt for future reference.</div>
</body>
</html>`;
}

export default function CheckoutScreen({ navigation }: any) {
  const cart = useCart();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState<string | null>(null);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);       // ← NEW
  const [result, setResult] = useState<
    | {
        type: "success";
        order: OrderResponse;
        items: ReceiptItem[];
        customer: ReceiptCustomer;
        date: string;
      }
    | { type: "error"; message: string }
    | null
  >(null);

  // Validate form, then open the review sheet
  const handleReview = () => {
    if (!name.trim() || !email.trim() || !phone.trim()) {
      Alert.alert("Missing info", "Name, email and phone are required.");
      return;
    }

    if (name.trim().length > 30) {
      Alert.alert("Name too long", "Name must be 30 characters or fewer.");
      return;
    }

     const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      Alert.alert(
        "Invalid email",
        "Please enter a valid email address (e.g. you@example.com)."
      );
      return;
    }

    if (cart.items.length === 0) {
      Alert.alert("Empty cart", "Add at least one part before placing the order.");
      return;
    }
    setReviewOpen(true);
  };

  // Actual API call — runs only after user confirms in the review sheet
  const submit = async () => {
    setReviewOpen(false);
    setLoading(true);
    try {
      const res = await api.post("/orders", {
        customer: { name: name.trim(), email: email.trim(), phone: phone.trim() },
        note: note.trim() || null,
        items: cart.items.map((i) => ({ code: i.code, quantity: i.quantity })),
      });
      if (!res.data.success) throw new Error(res.data.message ?? "Order failed");
      const order: OrderResponse = res.data.data;
      const items: ReceiptItem[] = cart.items.map((i) => ({
        code: i.code,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      }));
      cart.clear();
      setResult({
        type: "success",
        order,
        items,
        customer: {
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          note: note.trim(),
        },
        date: new Date().toLocaleString(),
      });
    } catch (e: any) {
      setResult({
        type: "error",
        message: e?.response?.data?.message ?? e.message ?? "Something went wrong",
      });
    } finally {
      setLoading(false);
    }
  };

  const downloadReceipt = async () => {
    if (result?.type !== "success") return;
    setPdfLoading(true);
    try {
      const html = buildReceiptHtml({
        orderNumber: String(result.order.orderNumber),
        total: result.order.total,
        date: result.date,
        items: result.items,
        customer: result.customer,
      });
      const { base64 } = await Print.printToFileAsync({ html, base64: true });
      if (!base64) throw new Error("No PDF data returned.");
      const safeNumber = String(result.order.orderNumber).replace(/[^A-Za-z0-9_-]/g, "-");
      const fileName = `Order-${safeNumber}.pdf`;
      const destUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(destUri, base64, {
        encoding: FileSystem.EncodingType.Base64,
      });
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(destUri, {
          mimeType: "application/pdf",
          UTI: "com.adobe.pdf",
          dialogTitle: `Order ${result.order.orderNumber}`,
        });
      } else {
        Alert.alert("Receipt saved", `Saved as ${fileName} in the app's files.`);
      }
    } catch (e: any) {
      Alert.alert("Could not create PDF", e?.message ?? "Please try again.");
    } finally {
      setPdfLoading(false);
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
              Thank you{result.customer.name ? `, ${result.customer.name}` : ""}. We have received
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
                {result.customer.phone}
              </Text>
            </View>
            <View className="h-px bg-zinc-100 my-4" />
              {/* Total */}
              <View className="flex-row items-end justify-between pt-3 mt-1 border-t-2 border-zinc-900">
                <Text className="text-zinc-900 text-base font-bold">Total</Text>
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
            onPress={downloadReceipt}
            disabled={pdfLoading}
            accessibilityRole="button"
            accessibilityLabel="Download receipt as PDF"
            accessibilityState={{ disabled: pdfLoading, busy: pdfLoading }}
            className="h-16 rounded-full bg-white border-2 border-zinc-900 flex-row items-center justify-center mb-3 active:bg-zinc-100"
          >
            {pdfLoading ? (
              <ActivityIndicator color="#18181b" />
            ) : (
              <>
                <Text className="text-xl mr-2">📄</Text>
                <Text className="text-zinc-900 font-bold text-lg">
                  Download receipt (PDF)
                </Text>
              </>
            )}
          </Pressable>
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
            onPress={handleReview}
            disabled={loading}
            accessibilityRole="button"
            accessibilityLabel="Review order"
            accessibilityState={{ disabled: loading }}
            className="h-16 rounded-full bg-red-600 items-center justify-center mb-3 active:bg-red-700"
            style={{
              shadowColor: "#dc2626",
              shadowOpacity: 0.35,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
            }}
          >
            <Text className="text-white font-bold text-lg">Review order</Text>
          </Pressable>
        </SafeAreaView>
      </KeyboardAvoidingView>

      {/* ─── REVIEW SHEET ─── */}
      <Modal
        visible={reviewOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setReviewOpen(false)}
      >
        <View className="flex-1 justify-end">
          <Pressable
            className="absolute inset-0 bg-black/40"
            onPress={() => setReviewOpen(false)}
            accessibilityLabel="Close review"
          />
          <SafeAreaView
            edges={["bottom"]}
            className="bg-white rounded-t-[32px] px-5 pt-4"
            style={{ maxHeight: "88%" }}
          >
            <View className="self-center w-10 h-1.5 rounded-full bg-zinc-200 mb-4" />
            <Text
              className="text-2xl font-extrabold text-zinc-950 mb-1"
              style={{ letterSpacing: -0.5 }}
            >
              Review your order
            </Text>
            <Text className="text-sm text-zinc-500 mb-4">
              Check everything is correct. Tap Edit to fix any details.
            </Text>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 16 }}
            >
              {/* Customer details */}
              <View className="bg-zinc-50 rounded-2xl p-4 mb-4">
                <Text className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                  Your details
                </Text>
                <View className="mb-2">
                  <Text className="text-xs text-zinc-400">Name</Text>
                  <Text className="text-zinc-900 font-semibold">{name.trim()}</Text>
                </View>
                <View className="mb-2">
                  <Text className="text-xs text-zinc-400">Email</Text>
                  <Text className="text-zinc-900 font-semibold">{email.trim()}</Text>
                </View>
                <View className={note.trim() ? "mb-2" : ""}>
                  <Text className="text-xs text-zinc-400">Phone</Text>
                  <Text className="text-zinc-900 font-semibold">{phone.trim()}</Text>
                </View>
                {note.trim() ? (
                  <View>
                    <Text className="text-xs text-zinc-400">Note</Text>
                    <Text className="text-zinc-900 font-semibold">{note.trim()}</Text>
                  </View>
                ) : null}
              </View>

              {/* Items */}
              <Text className="text-xs font-bold text-zinc-500 uppercase tracking-wide mb-2">
                Items ({cart.items.length})
              </Text>
              <View className="bg-zinc-50 rounded-2xl p-4 mb-4">
                {cart.items.map((i, idx) => (
                  <View
                    key={`${i.code}-${idx}`}
                    className={`flex-row items-start justify-between ${
                      idx < cart.items.length - 1 ? "mb-3 pb-3 border-b border-zinc-200" : ""
                    }`}
                  >
                    <View className="flex-1 mr-3">
                      <Text className="text-zinc-900 font-semibold" numberOfLines={2}>
                        {i.name}
                      </Text>
                      <Text className="text-xs text-zinc-500 mt-0.5">
                        {i.code} • {i.quantity} × NPR {i.price.toLocaleString()}
                      </Text>
                    </View>
                    <Text className="text-zinc-900 font-bold">
                      NPR {(i.price * i.quantity).toLocaleString()}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Total */}
              <View className="flex-row items-end justify-between pt-3 mt-1 border-t-2 border-zinc-900">
                <Text className="text-zinc-900 text-base font-bold">Total</Text>
                <Text
                  className="text-2xl font-extrabold text-zinc-900"
                  style={{ letterSpacing: -0.6 }}
                >
                  NPR {cart.subtotal.toLocaleString()}
                </Text>
              </View>
            </ScrollView>

            {/* Actions */}
            <View className="flex-row pt-3 pb-3" style={{ gap: 12 }}>
              <Pressable
                onPress={() => setReviewOpen(false)}
                accessibilityRole="button"
                accessibilityLabel="Edit order details"
                className="h-14 px-6 rounded-full bg-zinc-200 items-center justify-center active:bg-zinc-300"
              >
                <Text className="text-zinc-800 font-bold text-base">Edit</Text>
              </Pressable>
              <Pressable
                onPress={submit}
                disabled={loading}
                accessibilityRole="button"
                accessibilityLabel="Confirm and place order"
                accessibilityState={{ disabled: loading, busy: loading }}
                className={`flex-1 h-14 rounded-full items-center justify-center ${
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
                  <Text className="text-white font-bold text-base">
                    Confirm & place order
                  </Text>
                )}
              </Pressable>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    </SafeAreaView>
  );
}