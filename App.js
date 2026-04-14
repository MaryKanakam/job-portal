import 'react-native-gesture-handler';
import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import LoginScreen from './LoginScreen';
import DashboardScreen from './dashboardScreen';
import ProfileScreen from './ProfileScreen';
import CustomDrawerContent from './CustomDrawerContent';
import JobDetailsScreen from './JobDetailsScreen';

import AppliedJobsScreen from './AppliedJobsScreen';
import SavedJobsScreen from './SavedJobsScreen';

const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();

function DrawerRoutes() {
  return (
    <Drawer.Navigator
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerActiveBackgroundColor: '#EEF2FF',
        drawerActiveTintColor: '#4F46E5',
        drawerInactiveTintColor: '#334155',
        drawerLabelStyle: { fontSize: 15, fontWeight: '600', marginLeft: -10 },
      }}
    >
      <Drawer.Screen 
        name="Dashboard" 
        component={DashboardScreen} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="home-outline" size={22} color={color} />
        }}
      />
      <Drawer.Screen 
        name="Applied Jobs" 
        component={AppliedJobsScreen} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="briefcase-outline" size={22} color={color} />
        }}
      />
      <Drawer.Screen 
        name="Saved Jobs" 
        component={SavedJobsScreen} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="heart-outline" size={22} color={color} />
        }}
      />
      <Drawer.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{
          drawerIcon: ({ color }) => <Ionicons name="person-outline" size={22} color={color} />
        }}
      />
    </Drawer.Navigator>
  );
}

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(null);

  useEffect(() => {
    const checkLogin = async () => {
      // ⚠️ Temporarily clearing the token on boot so you ALWAYS see the Login Screen
      await AsyncStorage.removeItem("userToken");
      
      const token = await AsyncStorage.getItem("userToken");
      setIsLoggedIn(token ? true : false);
    };
    checkLogin();
  }, []);

  if (isLoggedIn === null) return null;

  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }} initialRouteName={isLoggedIn ? "Home" : "Login"}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Home" component={DrawerRoutes} />
          <Stack.Screen name="JobDetails" component={JobDetailsScreen} />
        </Stack.Navigator>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}