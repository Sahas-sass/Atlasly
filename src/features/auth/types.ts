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

/** Keeps only the fields the app needs (DummyJSON returns a much larger user record). */
export function toUser(raw: User): User {
  const { id, username, email, firstName, lastName, image } = raw;
  return { id, username, email, firstName, lastName, image };
}
