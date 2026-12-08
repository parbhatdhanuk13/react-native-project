import "./global.css";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import BackScreen from "./src/screens/BackScreen";
import FrontScreen from "./src/screens/FrontScreen";
import DataScreen from "./src/screens/DataScreen";
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName="Front">
        <Stack.Screen name="Front" component={FrontScreen} />
        <Stack.Screen name="Back" component={BackScreen} />
        <Stack.Screen name="Data" component={DataScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
