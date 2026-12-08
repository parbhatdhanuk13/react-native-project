import { View, Text, TouchableOpacity, Pressable } from "react-native";

export default function FrontScreen({ navigation }: any) {
  return (
    <View className="flex-1 justify-center items-center bg-gray-100">
      <Text className="text-2xl font-bold mb-6">Hello from Front Screen!</Text>

      <TouchableOpacity
        className="bg-blue-600 px-6 py-3 rounded-xl"
        onPress={() => navigation.navigate("Back")} // Goes to Back screen
      >
        <Text className="text-white font-bold">Go Back</Text>
      </TouchableOpacity>

        <Pressable
        onPress={() => navigation.navigate("Data")}
        className="bg-blue-600 px-6 py-3 rounded-lg"
      >
        <Text className="text-white font-bold">View Data</Text>
      </Pressable>
    </View>
  );
}
