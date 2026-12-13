import React, { useEffect, useState } from "react";
import { View, Text, FlatList, ActivityIndicator, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";
import { Product } from "../types/types";
import { useCart } from "../contexts/CartContext";

export default function ProductsScreen({ route, navigation }: any) {
  const { categoryId, title } = route.params ?? {};
  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const cart = useCart();

  useEffect(() => {
    (async () => {
      try {
        const res = await api.get("/products", { params: { categoryId } });
        if (!res.data.success) throw new Error(res.data.message ?? "Failed");
        setData(res.data.data ?? []);
      } catch (e: any) {
        setError(e?.response?.data?.message || e?.message || "Failed");
      } finally {
        setLoading(false);
      }
    })();
  }, [categoryId]);

  if (loading)
    return (
      <View className="flex-1 items-center justify-center bg-slate-50">
        <ActivityIndicator size="large" color="#f59e0b" />
      </View>
    );

  if (error)
    return (
      <View className="flex-1 items-center justify-center bg-slate-50 px-6">
        <Text className="text-red-600 font-semibold mb-2">Error</Text>
        <Text className="text-slate-500 text-center">{error}</Text>
      </View>
    );

  return (
    <SafeAreaView className="flex-1 bg-slate-50">
      <View className="px-5 pt-4 pb-3 flex-row items-center justify-between">
        <View className="flex-1 mr-2">
          <Text className="text-2xl font-extrabold text-slate-900" numberOfLines={1}>
            {title ?? "Products"}
          </Text>
          <Text className="text-sm text-slate-500 mt-1">{data.length} parts</Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("Cart")}
          className="bg-amber-500 px-4 py-2 rounded-xl active:bg-amber-600"
        >
          <Text className="text-white font-bold">Cart ({cart?.count})</Text>
        </Pressable>
      </View>

      <FlatList
        data={data}
        keyExtractor={(p) => p.code}
        contentContainerStyle={{ padding: 16, paddingBottom: 40 }}
        renderItem={({ item }) => (
          <View className="bg-amber-50 border border-amber-100 rounded-2xl p-4 mb-3">
            <Text className="text-base font-bold text-slate-900">{item.name}</Text>
            <Text className="text-xs text-slate-500 mt-1">Code: {item.code}</Text>
            <View className="flex-row items-center justify-between mt-3">
              <Text className="text-lg font-bold text-slate-900">
                NPR {Number(item.price).toLocaleString()}
              </Text>
              <Pressable
                onPress={() =>
                  cart?.add({
                    code: item.code,
                    name: item.name,
                    price: Number(item.price),
                    quantity: 1,
                  })
                }
                className="bg-amber-500 px-4 py-2 rounded-xl active:bg-amber-600"
              >
                <Text className="text-white font-bold">Add</Text>
              </Pressable>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View className="items-center mt-20">
            <Text className="text-slate-500">No products in this category</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}