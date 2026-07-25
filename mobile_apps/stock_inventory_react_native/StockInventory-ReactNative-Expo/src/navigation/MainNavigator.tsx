import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import MaterialCommunityIcons from '@react-native-vector-icons/material-community-icons';
import { useAuthStore } from '../store/authStore';
import { colors } from '../theme/theme';

// Screens
import DashboardScreen from '../screens/DashboardScreen';
import ProductsScreen from '../screens/ProductsScreen';
import ProductDetailScreen from '../screens/ProductDetailScreen';
import AddProductScreen from '../screens/AddProductScreen';
import StockMovementScreen from '../screens/StockMovementScreen';
import ReportsScreen from '../screens/ReportsScreen';
import SettingsScreen from '../screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const ProductStack = createStackNavigator();

const ProductStackNavigator = () => (
  <ProductStack.Navigator
    screenOptions={{
      headerShown: false,
    }}
  >
    <ProductStack.Screen name="ProductsList" component={ProductsScreen} />
    <ProductStack.Screen name="ProductDetail" component={ProductDetailScreen} />
    <ProductStack.Screen name="AddProduct" component={AddProductScreen} />
  </ProductStack.Navigator>
);

const MainNavigator = () => {
  const { user } = useAuthStore();
  const isAdmin = user?.role === 'admin';

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.gray,
        tabBarStyle: {
          borderTopColor: colors.border,
          backgroundColor: colors.white,
          paddingBottom: 8,
          paddingTop: 8,
          height: 60,
        },
        tabBarIcon: ({ color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Dashboard':
              iconName = 'view-dashboard';
              break;
            case 'Products':
              iconName = 'package-variant-multiple';
              break;
            case 'StockMovement':
              iconName = 'warehouse';
              break;
            case 'Reports':
              iconName = 'chart-line';
              break;
            case 'Settings':
              iconName = 'cog';
              break;
            default:
              iconName = 'circle';
          }

          return <MaterialCommunityIcons name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          tabBarLabel: 'Dashboard',
        }}
      />
      <Tab.Screen
        name="Products"
        component={ProductStackNavigator}
        options={{
          tabBarLabel: 'Products',
        }}
      />
      <Tab.Screen
        name="StockMovement"
        component={StockMovementScreen}
        options={{
          tabBarLabel: 'Stock',
        }}
      />
      {isAdmin && (
        <>
          <Tab.Screen
            name="Reports"
            component={ReportsScreen}
            options={{
              tabBarLabel: 'Reports',
            }}
          />
        </>
      )}
      <Tab.Screen
        name="Settings"
        component={SettingsScreen}
        options={{
          tabBarLabel: 'Settings',
        }}
      />
    </Tab.Navigator>
  );
};

export default MainNavigator;
