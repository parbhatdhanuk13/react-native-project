import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import api from "../api/api";
import { CategoryDetail } from "../types/types";
import { useCart } from "../contexts/CartContext";

function ChildRow({
  child,
  onPress,
}: {
  child: CategoryDetail["children"][number];
  onPress: () => void;
}) {
  const title = child.name?.en_US ?? `Category ${child.id}`;
  const hasParts = child.product_count > 0;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`Open ${title}`}
      android_ripple={{ color: "#fecaca" }}
      style={({ pressed }) => ({
        backgroundColor: pressed ? "#fee2e2" : "#fef2f2",
        transform: [{ scale: pressed ? 0.985 : 1 }],
      })}
      className="flex-row items-center p-3.5 mb-4 rounded-[28px]"
    >
      <View className="w-14 h-14 rounded-2xl bg-red-600 items-center justify-center mr-4">
        {hasParts ? (
          <>
            <Text className="text-white text-lg font-extrabold leading-5">
              {child.product_count}
            </Text>
            <Text className="text-red-100 text-[10px] font-medium">
              {child.product_count === 1 ? "part" : "parts"}
            </Text>
          </>
        ) : (
          <Text className="text-white text-xl font-bold">☰</Text>
        )}
      </View>

      <View className="flex-1 pr-2">
        <Text
          className="text-lg font-bold text-zinc-900"
          style={{ letterSpacing: -0.2 }}
          numberOfLines={1}
        >
          {title}
        </Text>
        <Text className="text-sm text-zinc-500 mt-0.5">
          {hasParts ? "Browse parts" : "See subcategories"}
        </Text>
      </View>

      <Text
        className="text-red-600 text-3xl font-light pr-1"
        style={{ marginTop: -3 }}
      >
        ›
      </Text>
    </Pressable>
  );
}

function ProductCard({
  product,
  onAdd,
}: {
  product: CategoryDetail["products"][number];
  onAdd: () => void;
}) {
  const price = Number(product.price);
  const available = product.is_published === true;

  return (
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
      <Text
        className="text-lg font-bold text-zinc-900 leading-6"
        style={{ letterSpacing: -0.2 }}
        numberOfLines={2}
      >
        {product.name}
      </Text>

      <View className="self-start bg-zinc-100 rounded-full px-3 py-1 mb-3">
        <Text className="text-zinc-600 text-xs font-semibold">
          Code: {product.code}
        </Text>
        <Text className="text-zinc-600 text-xs font-semibold">
          Barcode: {product.barcode}
        </Text>
      </View>

      <View className="flex-row items-end justify-between mt-5">
        <View>
          <Text className="text-xs text-zinc-400 font-medium">Price</Text>
          <View className="flex-row items-baseline mt-0.5">
            <Text className="text-sm font-bold text-zinc-500 mr-1">NPR</Text>
            <Text
              className="text-2xl font-extrabold text-zinc-900"
              style={{ letterSpacing: -0.5 }}
            >
              {price.toLocaleString()}
            </Text>
          </View>
        </View>

        {available ? (
          <Pressable
            onPress={onAdd}
            accessibilityRole="button"
            accessibilityLabel={`Add ${product.name} to cart`}
            className="bg-red-600 h-12 pl-4 pr-6 rounded-full flex-row items-center justify-center active:bg-red-700"
            style={{
              shadowColor: "#dc2626",
              shadowOpacity: 0.3,
              shadowRadius: 10,
              shadowOffset: { width: 0, height: 5 },
              elevation: 5,
            }}
          >
            <View className="w-6 h-6 rounded-full bg-white/25 items-center justify-center mr-2">
              <Text
                className="text-white font-bold text-base"
                style={{ marginTop: -1 }}
              >
                +
              </Text>
            </View>
            <Text className="text-white font-bold text-base">Add to cart</Text>
          </Pressable>
        ) : (
          <View
            className="bg-zinc-200 h-12 pl-4 pr-5 rounded-full flex-row items-center justify-center"
            accessibilityRole="text"
            accessibilityLabel={`${product.name} is publishing soon`}
          >
            <Text className="text-base mr-2">⏳</Text>
            <Text className="text-zinc-600 font-bold text-sm">
              Publishing soon
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}

export default function CategoryScreen({ route, navigation }: any) {
  const categoryId = route.params?.categoryId ?? 27;
  const [data, setData] = useState<CategoryDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const cart = useCart();

  const load = useCallback(async () => {
    try {
      setError(null);
      const res = await api.get(`/category/${categoryId}`);
      if (!res.data.success) throw new Error(res.data.message ?? "Failed");
      setData(res.data.data);
    } catch (e: any) {
      setError(
        e?.response?.data?.message || e?.message || "Something went wrong",
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [categoryId]);

  useEffect(() => {
    setLoading(true);
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (loading)
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <StatusBar style="dark" />
        <View className="w-16 h-16 rounded-full bg-red-50 items-center justify-center">
          <ActivityIndicator size="large" color="#dc2626" />
        </View>
        <Text className="mt-4 text-zinc-500 text-sm">Loading...</Text>
      </View>
    );

  if (error)
    return (
      <View className="flex-1 items-center justify-center bg-white px-8">
        <StatusBar style="dark" />
        <View className="w-20 h-20 rounded-full bg-red-50 items-center justify-center mb-5">
          <Text className="text-4xl">⚠️</Text>
        </View>
        <Text className="text-zinc-900 text-xl font-extrabold mb-2">
          Something went wrong
        </Text>
        <Text className="text-zinc-500 text-center leading-6 mb-6">{error}</Text>
        <Pressable
          onPress={() => {
            setLoading(true);
            load();
          }}
          accessibilityRole="button"
          accessibilityLabel="Try again"
          className="h-14 px-8 bg-red-600 rounded-2xl items-center justify-center active:bg-red-700"
        >
          <Text className="text-white font-bold text-base">Try again</Text>
        </Pressable>
      </View>
    );

  if (!data) return null;

  const title = data.category.name?.en_US ?? "Category";
  const rows = [
    ...data.children.map((c) => ({ type: "child" as const, data: c })),
    ...data.products.map((p) => ({ type: "product" as const, data: p })),
  ];

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#f4f4f5" }}
      edges={["top", "left", "right"]}
    >
      <StatusBar style="dark" />

      {/* ─── FIXED HEADER (stays on screen while list scrolls) ─── */}
      <View style={{ flexShrink: 0 }}>
        {/* Top bar */}
        <View className="flex-row items-center justify-between px-5 pt-3 pb-2">
          {navigation.canGoBack() ? (
            <Pressable
              onPress={() => navigation.goBack()}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              className="w-11 h-11 rounded-full items-center justify-center bg-white active:bg-zinc-50"
              style={{
                shadowColor: "#18181b",
                shadowOpacity: 0.08,
                shadowRadius: 8,
                shadowOffset: { width: 0, height: 3 },
                elevation: 2,
              }}
            >
              <Text
                className="text-zinc-800 font-bold text-xl"
                style={{ marginTop: -2 }}
              >
                ‹
              </Text>
            </Pressable>
          ) : (
            <View className="w-11 h-11" />
          )}

          <Pressable
            onPress={() => navigation.navigate("Cart")}
            accessibilityRole="button"
            accessibilityLabel="Open cart"
            className="bg-zinc-900 flex-row items-center h-11 pl-4 pr-2.5 rounded-full active:bg-zinc-700"
          >
            <Text className="text-white font-bold text-base mr-2">Cart</Text>
            <View className="min-w-[24px] h-6 px-1.5 rounded-full bg-red-600 items-center justify-center">
              <Text className="text-white text-xs font-extrabold">
                {cart.count}
              </Text>
            </View>
          </Pressable>
        </View>

        {/* Title + search bar */}
        <View className="px-5 pt-3 pb-3">
          <Text
            className="text-[32px] font-extrabold text-zinc-950"
            style={{ letterSpacing: -0.8, lineHeight: 38 }}
            numberOfLines={2}
          >
            {title}
          </Text>
          <Text className="text-sm text-zinc-500 mt-1.5">
            {data.children.length > 0 &&
              `${data.children.length} subcategories`}
            {data.children.length > 0 && data.products.length > 0 && " • "}
            {data.products.length > 0 &&
              `${data.products.length} part${data.products.length === 1 ? "" : "s"}`}
            {data.children.length === 0 &&
              data.products.length === 0 &&
              "No items yet"}
          </Text>

          <Pressable
            onPress={() => navigation.navigate("Search")}
            accessibilityRole="search"
            accessibilityLabel="Search all parts"
            className="flex-row items-center bg-white rounded-full h-12 px-4 mt-4 active:bg-zinc-50"
            style={{
              shadowColor: "#18181b",
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
              elevation: 2,
            }}
          >
            <Text className="text-base mr-2">🔍</Text>
            <Text
              className="text-zinc-400 text-base flex-1"
              numberOfLines={1}
            >
              Search all parts
            </Text>
          </Pressable>
        </View>
      </View>

      {/* ─── SCROLLING LIST ─── */}
      <FlatList
        style={{ flex: 1 }}
        data={rows}
        showsVerticalScrollIndicator={false}
        keyExtractor={(row, index) =>
          row.type === "child"
            ? `c-${row.data.id}-${index}`
            : `p-${row.data.code}-${index}`
        }
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
        renderItem={({ item }) =>
          item.type === "child" ? (
            <ChildRow
              child={item.data}
              onPress={() =>
                navigation.push("Category", { categoryId: item.data.id })
              }
            />
          ) : (
            <ProductCard
              product={item.data}
              onAdd={() =>
                cart.add({
                  code: item.data.code,
                  name: item.data.name,
                  price: Number(item.data.price),
                  quantity: 1,
                })
              }
            />
          )
        }
        ListEmptyComponent={
          <View className="items-center mt-16 px-8">
            <View className="w-24 h-24 rounded-full bg-red-50 items-center justify-center mb-5">
              <Text className="text-5xl">📦</Text>
            </View>
            <Text className="text-zinc-900 text-xl font-extrabold">
              Nothing here yet
            </Text>
            <Text className="text-zinc-500 text-center mt-2 leading-6">
              Pull down to refresh, or go back and try another category.
            </Text>
          </View>
        }
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#dc2626"
            colors={["#dc2626"]}
          />
        }
      />

      {/* Floating cart bar */}
      {cart.count > 0 && (
        <View className="absolute bottom-5 left-5 right-5">
          <Pressable
            onPress={() => navigation.navigate("Cart")}
            accessibilityRole="button"
            accessibilityLabel="View cart"
            className="bg-zinc-900 rounded-full h-16 pl-3 pr-6 flex-row items-center justify-between active:bg-zinc-700"
            style={{
              shadowColor: "#18181b",
              shadowOpacity: 0.35,
              shadowRadius: 14,
              shadowOffset: { width: 0, height: 8 },
              elevation: 8,
            }}
          >
            <View className="flex-row items-center">
              <View className="min-w-[40px] h-10 px-3 rounded-full bg-red-600 items-center justify-center mr-3">
                <Text className="text-white text-base font-extrabold">
                  {cart.count}
                </Text>
              </View>
              <Text className="text-white font-bold text-base">View cart</Text>
            </View>
            <Text className="text-white font-extrabold text-base">
              NPR {cart.subtotal.toLocaleString()}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}
