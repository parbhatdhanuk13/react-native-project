import { View, Text, TouchableOpacity } from "react-native";

export default function BackScreen({ navigation }: any) {
  return (
    <View className="flex-1 justify-center items-center bg-gray-100">
      <Text className="text-2xl font-bold mb-6">Hello from Back Screen!</Text>

      <TouchableOpacity
        className="bg-blue-600 px-6 py-3 rounded-xl"
        onPress={() => navigation.navigate("Front")} // Goes back to Front
      >
        <Text className="text-white font-bold">Go Front</Text>
      </TouchableOpacity>
    </View>
  );
}
