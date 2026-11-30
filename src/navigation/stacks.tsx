import { createNativeStackNavigator } from '@react-navigation/native-stack';

import { DetailsScreen } from '@/features/countries/screens/DetailsScreen';
import { ExploreScreen } from '@/features/countries/screens/ExploreScreen';
import { HomeScreen } from '@/features/countries/screens/HomeScreen';
import { FavouritesScreen } from '@/features/favourites/screens/FavouritesScreen';

import type { ExploreStackParamList, FavouritesStackParamList, HomeStackParamList } from './types';

const screenOptions = { headerShown: false, animation: 'slide_from_right' } as const;

/** Home → Details */
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
export function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={screenOptions}>
      <HomeStack.Screen name="Home" component={HomeScreen} />
      <HomeStack.Screen name="Details" component={DetailsScreen} />
    </HomeStack.Navigator>
  );
}

/** Explore → Details */
const ExploreStack = createNativeStackNavigator<ExploreStackParamList>();
export function ExploreStackNavigator() {
  return (
    <ExploreStack.Navigator screenOptions={screenOptions}>
      <ExploreStack.Screen name="Explore" component={ExploreScreen} />
      <ExploreStack.Screen name="Details" component={DetailsScreen} />
    </ExploreStack.Navigator>
  );
}

/** Favourites → Details */
const FavouritesStack = createNativeStackNavigator<FavouritesStackParamList>();
export function FavouritesStackNavigator() {
  return (
    <FavouritesStack.Navigator screenOptions={screenOptions}>
      <FavouritesStack.Screen name="Favourites" component={FavouritesScreen} />
      <FavouritesStack.Screen name="Details" component={DetailsScreen} />
    </FavouritesStack.Navigator>
  );
}
