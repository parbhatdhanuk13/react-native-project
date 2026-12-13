import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { CategoryNode } from "../types/types";

type Props = { node: CategoryNode; depth?: number };

export default function CategoryCard({ node, depth = 0 }: Props) {
  const navigation = useNavigation<any>();
  const [expanded, setExpanded] = useState(depth === 0);
  const hasChildren = !!node.children?.length;
  const title = node.name?.en_US ?? `Category ${node.id}`;
  const isRoot = depth === 0;

  const onPress = () => {
    if (hasChildren) setExpanded((p) => !p);
    else
      navigation.navigate("Products", {
        categoryId: node.id,
        title,
      });
  };

  return (
    <View
      className={`mb-3 rounded-2xl overflow-hidden border ${
        isRoot ? "bg-amber-50 border-amber-100" : "bg-amber-50/60 border-amber-100/70"
      } ${depth > 0 ? "ml-3" : ""}`}
    >
      <Pressable
        onPress={onPress}
        android_ripple={{ color: "#fde68a" }}
        style={({ pressed }) => ({
          backgroundColor: pressed ? "#fef3c7" : "transparent",
        })}
        className={`flex-row items-center justify-between px-4 ${
          isRoot ? "py-5" : "py-3.5"
        }`}
      >
        <View className="flex-1 pr-3">
          <Text
            className={`${
              isRoot ? "text-lg font-bold text-slate-900" : "text-sm font-semibold text-slate-800"
            }`}
            numberOfLines={1}
          >
            {title}
          </Text>
          {hasChildren && (
            <Text className="text-xs text-amber-800/70 mt-1">
              {node.children.length} sub-categor
              {node.children.length === 1 ? "y" : "ies"}
            </Text>
          )}
        </View>

        <View
          className={`rounded-full items-center justify-center bg-amber-400 ${
            isRoot ? "w-10 h-10" : "w-8 h-8"
          }`}
        >
          <Text className={`text-white font-bold ${isRoot ? "text-lg" : "text-base"}`}>
            {hasChildren ? (expanded ? "▾" : "▸") : "›"}
          </Text>
        </View>
      </Pressable>

      {expanded && hasChildren && (
        <View className="px-3 pb-3 pt-2 bg-white/60 border-t border-amber-100">
          {node.children.map((child) => (
            <CategoryCard key={child.id} node={child} depth={depth + 1} />
          ))}
        </View>
      )}
    </View>
  );
}