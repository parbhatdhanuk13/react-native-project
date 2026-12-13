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
  return (
    <Pressable
      onPress={onPress}
      android_ripple={{ color: "#fde68a" }}
      style={({ pressed }) => ({
        backgroundColor: pressed ? "#fef3c7" : "#fffbeb",
      })}
      className="flex-row items-center justify-between px-4 py-4 mb-2 rounded-2xl border border-amber-100"
    >
      <View className="flex-1 pr-3">
        <Text className="text-base font-bold text-slate-900" numberOfLines={1}>
          {title}
        </Text>
        <Text className="text-xs text-amber-800/70 mt-1">
          {child.product_count > 0
            ? `${child.product_count} part${child.product_count === 1 ? "" : "s"}`
            : "See subcategories"}
        </Text>
      </View>
      <View className="w-8 h-8 rounded-full items-center justify-center bg-amber-400">
        <Text className="text-white font-bold text-base">›</Text>
      </View>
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
  return (
    <View className="bg-white border border-slate-200 rounded-2xl p-4 mb-3">
      <View className="flex-row justify-between items-start">
        <View className="flex-1 pr-3">
          <Text className="text-base font-bold text-slate-900" numberOfLines={2}>
            {product.name}
          </Text>
          <Text className="text-xs text-slate-500 mt-1">Code: {product.code}</Text>
        </View>
        <Text className="text-base font-extrabold text-amber-600">
          NPR {price.toLocaleString()}
        </Text>
      </View>
      <Pressable
        onPress={onAdd}
        className="mt-3 bg-amber-500 rounded-xl py-2.5 items-center active:bg-amber-600"
      >
        <Text className="text-white font-bold">Add to cart</Text>
      </Pressable>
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
      setError(e?.response?.data?.message || e?.message || "Something went wrong");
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
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#f59e0b" />
        <Text className="mt-3 text-slate-500">Loading...</Text>
      </View>
    );

  if (error)
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6">
        <Text className="text-red-600 font-semibold mb-2">Error</Text>
        <Text className="text-slate-500 text-center mb-4">{error}</Text>
        <Pressable
          onPress={() => {
            setLoading(true);
            load();
          }}
          className="px-5 py-3 bg-amber-500 rounded-xl active:bg-amber-600"
        >
          <Text className="text-white font-bold">Try Again</Text>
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
    <SafeAreaView className="flex-1 bg-slate-50">
      <StatusBar style="dark" />

      {/* Top bar */}
      <View className="flex-row items-center justify-between px-4 pt-3 pb-2">
        {navigation.canGoBack() ? (
          <Pressable
            onPress={() => navigation.goBack()}
            className="w-9 h-9 rounded-full items-center justify-center bg-white border border-slate-200"
          >
            <Text className="text-slate-700 font-bold">‹</Text>
          </Pressable>
        ) : (
          <View className="w-9 h-9" />
        )}
        <Pressable
          onPress={() => navigation.navigate("Cart")}
          className="bg-amber-500 px-4 py-2 rounded-xl active:bg-amber-600"
        >
          <Text className="text-white font-bold">Cart ({cart.count})</Text>
        </Pressable>
      </View>

      <FlatList
        data={rows}
        keyExtractor={(row) =>
          row.type === "child" ? `c-${row.data.id}` : `p-${row.data.code}`
        }
        ListHeaderComponent={
          <View className="px-5 pt-2 pb-3">
            <Text className="text-2xl font-extrabold text-slate-900">{title}</Text>
            <Text className="text-sm text-slate-500 mt-1">
              {data.children.length > 0 && `${data.children.length} subcategories`}
              {data.children.length > 0 && data.products.length > 0 && " • "}
              {data.products.length > 0 &&
                `${data.products.length} part${data.products.length === 1 ? "" : "s"}`}
              {data.children.length === 0 &&
                data.products.length === 0 &&
                "No items yet"}
            </Text>
          </View>
        }
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: 100 }}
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
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#f59e0b"
            colors={["#f59e0b"]}
          />
        }
      />

      {/* Floating cart bar */}
      {cart.count > 0 && (
        <View className="absolute bottom-4 left-4 right-4">
          <Pressable
            onPress={() => navigation.navigate("Cart")}
            className="bg-amber-500 rounded-2xl py-4 flex-row items-center justify-center active:bg-amber-600"
          >
            <Text className="text-white font-bold text-base">
              View cart • NPR {cart.subtotal.toLocaleString()}
            </Text>
          </Pressable>
        </View>
      )}
    </SafeAreaView>
  );
}