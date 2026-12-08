
import { useEffect, useState } from "react";
import {
  View,
  Text,
  ActivityIndicator,
  ScrollView,
  StyleSheet,
  Pressable,
} from "react-native";

import axios from "axios";

interface Post {
  userId: number;
  id: number;
  title: string;
  body: string;
}

export default function DataScreen() {
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [count, setCount] = useState(0);

  useEffect(() => {
    // const fetchPost = async () => {
    //   try {
    //     const response = await axios.get<Post>("https://jsonplaceholder.typicode.com/posts/1");

    //     setPost(response.data);
    //   } catch (error) {
    //     setError("Failed to fetch post data.");
    //     console.log(error);
    //   } finally {
    //     setLoading(false);
    //   }
    // };

    // fetchPost();
    console.log("DataScreen mounted");
  }, []);

  console.log("outside useEffect, post:");

//   if (loading) {
//     return (
//       <View style={styles.center}>
//         <ActivityIndicator size="large" color="blue" />
//         <Text>Loading data...</Text>
//       </View>
//     );
//   }

//   if (error) {
//     return (
//       <View style={styles.center}>
//         <Text>{error}</Text>
//       </View>
//     );
//   }

  return (
    // <ScrollView contentContainerStyle={styles.container}>
    //   {post && (
    //     <View style={styles.card}>
    //       <Text style={styles.id}>Post ID: {post.id}</Text>

    //       <Text style={styles.title}>{post.title}</Text>

    //       <Text style={styles.body}>{post.body}</Text>

    //       <Text style={styles.userId}>User ID: {post.userId}</Text>
    //     </View>
    //   )}
    // </ScrollView>

    <View className="flex-1 justify-center items-center bg-gray-100">
      <Text className="text-2xl font-bold mb-6">Hello from Data Screen!</Text>

        <Pressable
        onPress={() => setCount(count + 1)}
        className="bg-blue-600 px-6 py-3 rounded-lg"
      >
        <Text className="text-white font-bold">Click</Text>
      </Pressable>
      <Text className="text-xl font-semibold mt-6">Count: {count}</Text>
    </View>
  );
}

// const styles = StyleSheet.create({
//   center: {
//     flex: 1,
//     justifyContent: "center",
//     alignItems: "center",
//   },
//   container: {
//     flexGrow: 1,
//     justifyContent: "center",
//     padding: 20,
//     backgroundColor: "#f3f4f6",
//   },
//   card: {
//     backgroundColor: "white",
//     padding: 20,
//     borderRadius: 12,
//     elevation: 3,
//   },
//   id: {
//     fontSize: 14,
//     color: "gray",
//   },
//   title: {
//     fontSize: 20,
//     fontWeight: "bold",
//     marginVertical: 12,
//   },
//   body: {
//     fontSize: 16,
//     lineHeight: 24,
//     color: "#444",
//   },
//   userId: {
//     marginTop: 15,
//     color: "gray",
//   },
// });
