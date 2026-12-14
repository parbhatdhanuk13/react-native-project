import { useEffect, useRef, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  Modal,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  StatusBar,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import api from "../api/api";
import { Product } from "../types/types";
import { useCart } from "../contexts/CartContext";

type Sort = "price_asc" | "price_desc" | "name_asc" | null;
type Filters = { sort: Sort; minPrice: string; maxPrice: string };

const EMPTY_FILTERS: Filters = { sort: null, minPrice: "", maxPrice: "" };

const SORT_OPTIONS: { value: Sort; label: string }[] = [
  { value: null, label: "Best match" },
  { value: "price_asc", label: "Price: low to high" },
  { value: "price_desc", label: "Price: high to low" },
  { value: "name_asc", label: "Name: A to Z" },
];

const CARD_SHADOW = {
  shadowColor: "#18181b",
  shadowOpacity: 0.1,
  shadowRadius: 18,
  shadowOffset: { width: 0, height: 8 },
  elevation: 4,
} as const;

function sortLabel(sort: Sort) {
  return SORT_OPTIONS.find((o) => o.value === sort)?.label ?? "";
}

export default function SearchScreen({ navigation }: any) {
  const cart = useCart();

  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [draft, setDraft] = useState<Filters>(EMPTY_FILTERS);
  const [sheetOpen, setSheetOpen] = useState(false);

  const [data, setData] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryKey, setRetryKey] = useState(0);
  const reqId = useRef(0);

  const activeCount =
    (filters.sort ? 1 : 0) + (filters.minPrice ? 1 : 0) + (filters.maxPrice ? 1 : 0);
  const hasQuery = debounced.length >= 2;
  const canSearch = hasQuery || activeCount > 0;

  useEffect(() => {
    const t = setTimeout(() => setDebounced(query.trim()), 400);
    return () => clearTimeout(t);
  }, [query]);

  useEffect(() => {
    if (!canSearch) {
      setData([]);
      setError(null);
      setLoading(false);
      return;
    }
    const id = ++reqId.current;
    setLoading(true);
    setError(null);
    (async () => {
      try {
        const res = await api.get("/search", {
          params: {
            q: hasQuery ? debounced : undefined,
            sort: filters.sort ?? undefined,
            minPrice: filters.minPrice || undefined,
            maxPrice: filters.maxPrice || undefined,
          },
        });
        if (id !== reqId.current) return;
        if (!res.data.success) throw new Error(res.data.message ?? "Failed");
        setData(res.data.data ?? []);
      } catch (e: any) {
        if (id !== reqId.current) return;
        setError(e?.response?.data?.message || e?.message || "Something went wrong");
      } finally {
        if (id === reqId.current) setLoading(false);
      }
    })();
  }, [debounced, hasQuery, filters, canSearch, retryKey]);

  // const openSheet = () => {
  //   setDraft(filters);
  //   setSheetOpen(true);
  // };
  // const applySheet = () => {
  //   setFilters(draft);
  //   setSheetOpen(false);
  // };
  // const numeric = (t: string) => t.replace(/[^0-9]/g, "");

  const submitNow = useCallback(() => setDebounced(query.trim()), [query]);

  const renderEmptyOrHint = () => {
    if (loading) return undefined;

    if (error)
      return (
        <View className="items-center mt-16 px-8">
          <View className="w-24 h-24 rounded-full bg-red-100 items-center justify-center mb-5">
            <Text className="text-5xl">⚠️</Text>
          </View>
          <Text className="text-zinc-900 text-xl font-extrabold">Search failed</Text>
          <Text className="text-zinc-500 text-center mt-2 leading-6">{error}</Text>
          <Pressable
            onPress={() => setRetryKey((k) => k + 1)}
            accessibilityRole="button"
            accessibilityLabel="Try again"
            className="h-14 px-8 mt-6 rounded-full bg-red-600 items-center justify-center active:bg-red-700"
          >
            <Text className="text-white font-bold text-base">Try again</Text>
          </Pressable>
        </View>
      );

    if (!canSearch)
      return (
        <View className="items-center mt-16 px-8">
          <View className="w-24 h-24 rounded-full bg-white items-center justify-center mb-5">
            <Text className="text-5xl">🔍</Text>
          </View>
          <Text className="text-zinc-900 text-xl font-extrabold">Find a part</Text>
          <Text className="text-zinc-500 text-center mt-2 leading-6">
            Type a part name or code. Use at least 2 letters.
          </Text>
        </View>
      );

    return (
      <View className="items-center mt-16 px-8">
        <View className="w-24 h-24 rounded-full bg-white items-center justify-center mb-5">
          <Text className="text-5xl">📦</Text>
        </View>
        <Text className="text-zinc-900 text-xl font-extrabold">No parts found</Text>
        <Text className="text-zinc-500 text-center mt-2 leading-6">
          Try a different word, check the spelling, or remove a filter.
        </Text>
      </View>
    );
  };

  return (
    <SafeAreaView
      style={{ flex: 1, backgroundColor: "#f4f4f5" }}
      edges={["top", "left", "right"]}
    >
      <StatusBar barStyle="dark-content" />

      {/* ─── FIXED HEADER (stays on screen while list scrolls) ─── */}
      <View
        style={{
          flexShrink: 0,
          backgroundColor: "#f4f4f5",
          zIndex: 10,
          shadowColor: "#18181b",
          shadowOpacity: 0.04,
          shadowRadius: 8,
          shadowOffset: { width: 0, height: 4 },
        }}
      >
        {/* Search bar row */}
        <View className="flex-row items-center px-5 pt-3 pb-3" style={{ gap: 10 }}>
          <Pressable
            onPress={() => navigation.goBack()}
            accessibilityRole="button"
            accessibilityLabel="Go back"
            className="w-12 h-12 rounded-full bg-white items-center justify-center active:bg-zinc-50"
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

          <View
            className="flex-1 flex-row items-center bg-white rounded-full h-12 px-4"
            style={{
              shadowColor: "#18181b",
              shadowOpacity: 0.08,
              shadowRadius: 8,
              shadowOffset: { width: 0, height: 3 },
              elevation: 2,
            }}
          >
            <Text className="text-base mr-2">🔍</Text>
            <TextInput
              value={query}
              onChangeText={setQuery}
              onSubmitEditing={submitNow}
              autoFocus
              autoCorrect={false}
              autoCapitalize="none"
              returnKeyType="search"
              placeholder="Search parts name or code"
              placeholderTextColor="#a1a1aa"
              className="flex-1 text-base text-zinc-900"
              style={{ height: 48 }}
            />
            {query.length > 0 && (
              <Pressable
                onPress={() => setQuery("")}
                accessibilityRole="button"
                accessibilityLabel="Clear search"
                hitSlop={10}
                className="w-6 h-6 rounded-full bg-zinc-200 items-center justify-center"
              >
                <Text className="text-zinc-600 text-xs font-bold">✕</Text>
              </Pressable>
            )}
          </View>

          {/* <Pressable
            onPress={openSheet}
            accessibilityRole="button"
            accessibilityLabel={`Filters${activeCount ? `, ${activeCount} active` : ""}`}
            className="w-12 h-12 rounded-full bg-zinc-900 items-center justify-center active:bg-zinc-700"
          >
            <Text className="text-white text-lg">⚙︎</Text>
            {activeCount > 0 && (
              <View className="absolute -top-1 -right-1 min-w-[20px] h-5 px-1 rounded-full bg-red-600 items-center justify-center">
                <Text className="text-white text-[11px] font-extrabold">
                  {activeCount}
                </Text>
              </View>
            )}
          </Pressable> */}
          
        </View>

        {/* Active filter chips */}
        {activeCount > 0 && (
          <View className="flex-row flex-wrap px-5 pb-2" style={{ gap: 8 }}>
            {filters.sort && (
              <Chip
                label={sortLabel(filters.sort)}
                onRemove={() => setFilters({ ...filters, sort: null })}
              />
            )}
            {!!filters.minPrice && (
              <Chip
                label={`From NPR ${Number(filters.minPrice).toLocaleString()}`}
                onRemove={() => setFilters({ ...filters, minPrice: "" })}
              />
            )}
            {!!filters.maxPrice && (
              <Chip
                label={`Up to NPR ${Number(filters.maxPrice).toLocaleString()}`}
                onRemove={() => setFilters({ ...filters, maxPrice: "" })}
              />
            )}
          </View>
        )}
      </View>

      {/* ─── SCROLLING LIST ─── */}
      <FlatList
        style={{ flex: 1 }}
        data={data}
        keyExtractor={(p, index) => `${p.code}-${index}`}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 120 }}
        ListHeaderComponent={
          canSearch && !error ? (
            <View className="flex-row items-center justify-between py-2">
              <Text className="text-sm text-zinc-500">
                {loading
                  ? "Searching..."
                  : `${data.length} ${data.length === 1 ? "result" : "results"}`}
              </Text>
              {loading && <ActivityIndicator size="small" color="#dc2626" />}
            </View>
          ) : undefined
        }
        renderItem={({ item }) => {
          const available = item.is_published === true;
          return (
            <View className="bg-white rounded-[28px] p-5 mb-4" style={CARD_SHADOW}>
              <View className="self-start bg-zinc-100 rounded-full px-3 py-1 mb-3">
                <Text className="text-zinc-600 text-xs font-semibold">
                  Code {item.code}
                </Text>
                  <Text className="text-zinc-600 text-xs font-semibold">
                  Barcode: {item.barcode}
                </Text>
              </View>
              <Text
                className="text-lg font-bold text-zinc-900 leading-6"
                style={{ letterSpacing: -0.2 }}
                numberOfLines={2}
              >
                {item.name}
              </Text>
              <View className="flex-row items-end justify-between mt-5">
                <View>
                  <Text className="text-xs text-zinc-400 font-medium">Price</Text>
                  <View className="flex-row items-baseline mt-0.5">
                    <Text className="text-sm font-bold text-zinc-500 mr-1">NPR</Text>
                    <Text
                      className="text-2xl font-extrabold text-zinc-900"
                      style={{ letterSpacing: -0.5 }}
                    >
                      {Number(item.price).toLocaleString()}
                    </Text>
                  </View>
                </View>

                {available ? (
                  <Pressable
                    onPress={() =>
                      cart.add({
                        code: item.code,
                        name: item.name,
                        price: Number(item.price),
                        quantity: 1,
                      })
                    }
                    accessibilityRole="button"
                    accessibilityLabel={`Add ${item.name} to cart`}
                    className="bg-red-600 h-12 pl-4 pr-6 rounded-full flex-row items-center active:bg-red-700"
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
                    className="bg-zinc-200 h-12 pl-4 pr-5 rounded-full flex-row items-center"
                    accessibilityRole="text"
                    accessibilityLabel={`${item.name} is publishing soon`}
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
        }}
        ListEmptyComponent={renderEmptyOrHint()}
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

      {/* Filter sheet */}
      {/* <Modal
        visible={sheetOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setSheetOpen(false)}
      >
        <KeyboardAvoidingView
          className="flex-1 justify-end"
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <Pressable
            className="absolute inset-0 bg-black/40"
            onPress={() => setSheetOpen(false)}
            accessibilityLabel="Close filters"
          />
          <SafeAreaView
            edges={["bottom"]}
            className="bg-white rounded-t-[32px] px-5 pt-3"
          >
            <View className="self-center w-10 h-1.5 rounded-full bg-zinc-200 mb-4" />
            <Text
              className="text-2xl font-extrabold text-zinc-950 mb-5"
              style={{ letterSpacing: -0.5 }}
            >
              Filters
            </Text>

            <Text className="text-sm font-semibold text-zinc-700 mb-3">
              Sort by
            </Text>
            <View className="flex-row flex-wrap mb-5" style={{ gap: 8 }}>
              {SORT_OPTIONS.map((o) => {
                const on = draft.sort === o.value;
                return (
                  <Pressable
                    key={o.label}
                    onPress={() => setDraft({ ...draft, sort: o.value })}
                    accessibilityRole="button"
                    accessibilityState={{ selected: on }}
                    className={`h-11 px-4 rounded-full items-center justify-center border-2 ${
                      on ? "bg-red-600 border-red-600" : "bg-white border-zinc-200"
                    }`}
                  >
                    <Text
                      className={`font-semibold ${
                        on ? "text-white" : "text-zinc-700"
                      }`}
                    >
                      {o.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text className="text-sm font-semibold text-zinc-700 mb-3">
              Price range (NPR)
            </Text>
            <View className="flex-row items-center mb-6" style={{ gap: 12 }}>
              <TextInput
                value={draft.minPrice}
                onChangeText={(t) => setDraft({ ...draft, minPrice: numeric(t) })}
                keyboardType="number-pad"
                placeholder="Min"
                placeholderTextColor="#a1a1aa"
                className="flex-1 bg-white rounded-2xl px-4 text-base text-zinc-900 border-2 border-zinc-200"
                style={{ height: 52 }}
              />
              <Text className="text-zinc-400 text-lg">–</Text>
              <TextInput
                value={draft.maxPrice}
                onChangeText={(t) => setDraft({ ...draft, maxPrice: numeric(t) })}
                keyboardType="number-pad"
                placeholder="Max"
                placeholderTextColor="#a1a1aa"
                className="flex-1 bg-white rounded-2xl px-4 text-base text-zinc-900 border-2 border-zinc-200"
                style={{ height: 52 }}
              />
            </View>

            <View className="flex-row pb-3" style={{ gap: 12 }}>
              <Pressable
                onPress={() => setDraft(EMPTY_FILTERS)}
                accessibilityRole="button"
                className="h-14 px-6 rounded-full bg-zinc-200 items-center justify-center active:bg-zinc-300"
              >
                <Text className="text-zinc-800 font-bold text-base">Reset</Text>
              </Pressable>
              <Pressable
                onPress={applySheet}
                accessibilityRole="button"
                className="flex-1 h-14 rounded-full bg-red-600 items-center justify-center active:bg-red-700"
              >
                <Text className="text-white font-bold text-base">Show results</Text>
              </Pressable>
            </View>
          </SafeAreaView>
        </KeyboardAvoidingView>
      </Modal> */}
      
    </SafeAreaView>
  );
}

function Chip({ label, onRemove }: { label: string; onRemove: () => void }) {
  return (
    <Pressable
      onPress={onRemove}
      accessibilityRole="button"
      accessibilityLabel={`Remove filter ${label}`}
      className="flex-row items-center bg-red-100 rounded-full pl-3 pr-2 h-8 active:bg-red-200"
    >
      <Text className="text-red-700 text-xs font-bold mr-1.5">{label}</Text>
      <View className="w-5 h-5 rounded-full bg-red-600 items-center justify-center">
        <Text className="text-white text-[10px] font-extrabold">✕</Text>
      </View>
    </Pressable>
  );
}