import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';

export default function TestScreen({ navigation }: any) {
  return (
    <View className="flex-1 justify-center items-center bg-gray-100">
      <Text className="text-2xl font-bold mb-6">Hello from Test Screenm!</Text>
      
      <TouchableOpacity 
        className="bg-blue-600 px-6 py-3 rounded-xl"
        onPress={() => navigation.goBack()} // Goes back to Login
      >
        <Text className="text-white font-bold">Go Back</Text>
      </TouchableOpacity>
    </View>
  );
}