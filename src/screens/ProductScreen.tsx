import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, FlatList, Image, Modal, TextInput,
  TouchableOpacity, Alert, ActivityIndicator,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import api from '../api/api';
import { useAuth } from '../context/AuthContext';

const SERVER_URL = `${process.env.EXPO_PUBLIC_BASE_URL}`; // For image display

export default function ProductScreen() {
  const { logout } = useAuth();

  const [products, setProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);

  // Add product form
  const [newName, setNewName] = useState('');
  const [newPrice, setNewPrice] = useState('');
  const [image, setImage] = useState<string | null>(null);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get('/getallproducts');
      setProducts(res.data);
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Pick image from gallery
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });
    if (!result.canceled) setImage(result.assets[0].uri);
  };

  // Add product (multipart upload)
  const handleAddProduct = async () => {
    if (!newName || !newPrice || !image) {
      Alert.alert('Error', 'All fields are required');
      return;
    }

    const formData = new FormData();
    formData.append('name', newName);
    formData.append('price', newPrice);

    const filename = image.split('/').pop() || 'photo.jpg';
    const match = /\.(\w+)$/.exec(filename);
    const type = match ? `image/${match[1]}` : 'image/jpeg';

    formData.append('image', { uri: image, name: filename, type } as any);

    try {
      await api.post('/addproduct', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      Alert.alert('Success', 'Product added!');
      setModalVisible(false);
      setNewName('');
      setNewPrice('');
      setImage(null);
      fetchProducts();
    } catch (err: any) {
      Alert.alert('Error', err.response?.data?.message || 'Upload failed');
    }
  };

  return (
    <View className="flex-1 bg-gray-50 pt-14">
      {/* Header */}
      <View className="flex-row justify-between items-center px-5 mb-4">
        <Text className="text-3xl font-extrabold text-gray-800">Products</Text>
        <TouchableOpacity onPress={logout} className="bg-red-100 px-4 py-2 rounded-lg">
          <Text className="text-red-600 font-bold">Logout</Text>
        </TouchableOpacity>
      </View>

      {/* Product List */}
      {loading ? (
        <ActivityIndicator size="large" color="#2563EB" className="mt-10" />
      ) : (
        <FlatList
          data={products}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={{ paddingBottom: 100 }} // Space for FAB
          ListEmptyComponent={
            <Text className="text-center mt-10 text-gray-400 text-lg">No products yet</Text>
          }
          renderItem={({ item }) => (
            <View className="flex-row bg-white p-4 mx-4 mb-3 rounded-2xl shadow-sm border border-gray-100 items-center">
              <Image
                source={{ uri: `${SERVER_URL}${item.imagePath}` }}
                className="w-16 h-16 rounded-xl bg-gray-200"
              />
              <View className="ml-4 flex-1">
                <Text className="text-lg font-bold text-gray-800">{item.name}</Text>
                <Text className="text-blue-600 font-semibold mt-1">${item.price}</Text>
              </View>
            </View>
          )}
        />
      )}

      {/* Floating Action Button (FAB) */}
      <TouchableOpacity 
        className="absolute bottom-8 right-6 w-16 h-16 bg-blue-600 rounded-full items-center justify-center shadow-lg"
        onPress={() => setModalVisible(true)}
      >
        <Text className="text-white text-4xl font-light mb-1">+</Text>
      </TouchableOpacity>

      {/* Add Product Modal */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View className="flex-1 bg-black/60 justify-center p-5">
          <View className="bg-white rounded-3xl p-6 shadow-xl">
            <Text className="text-2xl font-bold text-gray-800 mb-6">Add New Product</Text>

            <TextInput
              placeholder="Product Name" 
              placeholderTextColor="#9CA3AF"
              value={newName}
              onChangeText={setNewName} 
              className="border border-gray-300 p-4 rounded-xl mb-3 text-base bg-gray-50"
            />
            <TextInput
              placeholder="Price" 
              placeholderTextColor="#9CA3AF"
              value={newPrice}
              onChangeText={setNewPrice}
              keyboardType="numeric" 
              className="border border-gray-300 p-4 rounded-xl mb-5 text-base bg-gray-50"
            />

            {/* Image Picker Button */}
            <TouchableOpacity 
              className="bg-gray-100 p-3 rounded-xl items-center mb-3 border border-dashed border-gray-400"
              onPress={pickImage}
            >
              <Text className="text-gray-600 font-semibold">Pick an Image</Text>
            </TouchableOpacity>

            {image && (
              <Image source={{ uri: image }} className="w-24 h-24 rounded-lg mt-2 mb-4 self-center" />
            )}

            <View className="flex-row justify-between mt-4">
              <TouchableOpacity 
                className="flex-1 bg-gray-200 p-4 rounded-xl mr-3 items-center"
                onPress={() => setModalVisible(false)}
              >
                <Text className="text-gray-700 font-bold text-lg">Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity 
                className="flex-1 bg-blue-600 p-4 rounded-xl ml-3 items-center"
                onPress={handleAddProduct}
              >
                <Text className="text-white font-bold text-lg">Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}