import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  Alert, ActivityIndicator,
} from 'react-native';
import { useAuth } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';
export default function LoginScreen() {
  const { login } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
   const navigation = useNavigation<any>();

  const handleLogin = async () => {
    if (!username || !password) {
      Alert.alert('Error', 'Username and password required');
      return;
    }
    setLoading(true);
    try {
      await login(username, password);
      // No need to navigate manually — the Navigator switches automatically
    } catch (err: any) {
      Alert.alert('Login Failed', err.response?.data?.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View className="flex-1 justify-center p-6 bg-white">
      <Text className="text-3xl font-bold text-center mb-8 text-gray-800">
        My Shop
      </Text>

      <TextInput
        placeholder="Username"
        placeholderTextColor="#9CA3AF"
        value={username}
        onChangeText={setUsername}
        className="border border-gray-300 p-4 rounded-xl mb-4 text-base bg-gray-50 focus:border-blue-500"
        autoCapitalize="none"
      />
      
      <TextInput
        placeholder="Password"
        placeholderTextColor="#9CA3AF"
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        className="border border-gray-300 p-4 rounded-xl mb-6 text-base bg-gray-50 focus:border-blue-500"
      />

      <TouchableOpacity 
        className={`p-4 rounded-xl items-center mt-2 ${loading ? 'bg-blue-400' : 'bg-blue-600'}`}
        onPress={handleLogin} 
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text className="text-white font-bold text-lg">Login</Text>
        )}
      </TouchableOpacity>

        {/* 👈 2. Add this button */}
      <TouchableOpacity 
        className="mt-6 p-4 rounded-xl items-center border border-gray-300"
        onPress={() => navigation.navigate('Test')} 
      >
        <Text className="text-gray-700 font-bold text-lg">Go to Test Screen</Text>
      </TouchableOpacity>
    </View>
  );
}