/** The signed-in user as returned by DummyJSON (only the fields the app uses). */
export type User = {
  id: number;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  image?: string;
};

export type Tokens = { accessToken: string; refreshToken: string };

export type LoginRequest = { username: string; password: string };
export type LoginResponse = User & Tokens;

export type RegisterRequest = {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
};
