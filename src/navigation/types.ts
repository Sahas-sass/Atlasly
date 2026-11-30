import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/**
 * Typed route params for every navigator.
 * Details only ever receives the country code (e.g. "JPN"), never the whole object,
 * so the screen loads its own data.
 */
export type CountryDetailsParams = { code: string };

export type AuthStackParamList = {
  Welcome: undefined;
  Login: { registeredUsername?: string } | undefined;
  Register: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  Details: CountryDetailsParams;
};

export type ExploreStackParamList = {
  Explore: { region?: string } | undefined;
  Details: CountryDetailsParams;
};

export type FavouritesStackParamList = {
  Favourites: undefined;
  Details: CountryDetailsParams;
};

export type MainTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  ExploreTab: NavigatorScreenParams<ExploreStackParamList>;
  FavouritesTab: NavigatorScreenParams<FavouritesStackParamList>;
  ProfileTab: undefined;
};

export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  Main: NavigatorScreenParams<MainTabParamList>;
};

/* ---------- screen prop helpers ---------- */

export type AuthScreenProps<T extends keyof AuthStackParamList> = NativeStackScreenProps<
  AuthStackParamList,
  T
>;

export type HomeScreenProps<T extends keyof HomeStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<HomeStackParamList, T>,
  BottomTabScreenProps<MainTabParamList>
>;

export type ExploreScreenProps<T extends keyof ExploreStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<ExploreStackParamList, T>,
  BottomTabScreenProps<MainTabParamList>
>;

export type FavouritesScreenProps<T extends keyof FavouritesStackParamList> = CompositeScreenProps<
  NativeStackScreenProps<FavouritesStackParamList, T>,
  BottomTabScreenProps<MainTabParamList>
>;

export type ProfileScreenProps = BottomTabScreenProps<MainTabParamList, 'ProfileTab'>;

/** Details is registered in the Home, Explore and Favourites stacks; all share these params. */
export type DetailsScreenProps = NativeStackScreenProps<HomeStackParamList, 'Details'>;

declare global {
  namespace ReactNavigation {
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    interface RootParamList extends RootStackParamList {}
  }
}
