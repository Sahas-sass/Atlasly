import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import { ProfileScreen } from '@/features/profile/screens/ProfileScreen';

import { FloatingTabBar } from './FloatingTabBar';
import { ExploreStackNavigator, FavouritesStackNavigator, HomeStackNavigator } from './stacks';
import type { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();

export function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={{ headerShown: false }}
      tabBar={(props) => <FloatingTabBar {...props} />}
    >
      <Tab.Screen name="HomeTab" component={HomeStackNavigator} options={{ title: 'Home' }} />
      <Tab.Screen
        name="ExploreTab"
        component={ExploreStackNavigator}
        options={{ title: 'Explore' }}
      />
      <Tab.Screen
        name="FavouritesTab"
        component={FavouritesStackNavigator}
        options={{ title: 'Saved' }}
      />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: 'Profile' }} />
    </Tab.Navigator>
  );
}
