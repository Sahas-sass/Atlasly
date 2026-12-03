import { loginSchema, registerSchema } from '../schemas';

describe('loginSchema', () => {
  it('accepts valid credentials and trims username', () => {
    const result = loginSchema.safeParse({
      username: '  emilys  ',
      password: 'emilyspass',
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.username).toBe('emilys');
    }
  });

  it('rejects short username and invalid characters', () => {
    const shortResult = loginSchema.safeParse({ username: 'ab', password: 'secret1' });
    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      expect(shortResult.error.issues[0]?.message).toBe('Username must be at least 3 characters');
    }

    const badCharsResult = loginSchema.safeParse({ username: 'user@name', password: 'secret1' });
    expect(badCharsResult.success).toBe(false);
    if (!badCharsResult.success) {
      expect(badCharsResult.error.issues[0]?.message).toBe(
        'Use only letters, numbers, dots and underscores',
      );
    }
  });

  it('rejects missing or short password', () => {
    const emptyResult = loginSchema.safeParse({ username: 'emilys', password: '' });
    expect(emptyResult.success).toBe(false);

    const shortResult = loginSchema.safeParse({ username: 'emilys', password: '12345' });
    expect(shortResult.success).toBe(false);
    if (!shortResult.success) {
      expect(shortResult.error.issues[0]?.message).toBe('Password must be at least 6 characters');
    }
  });
});

describe('registerSchema', () => {
  const validPayload = {
    firstName: "Amina-Noor O'Connor",
    lastName: 'Silva',
    username: 'amina.silva_01',
    email: 'amina@example.com',
    password: 'Password1',
    confirmPassword: 'Password1',
  };

  it('accepts valid registration data including accented and hyphenated names', () => {
    expect(registerSchema.safeParse(validPayload).success).toBe(true);
  });

  it('rejects invalid email addresses', () => {
    const result = registerSchema.safeParse({ ...validPayload, email: 'not-an-email' });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.issues[0]?.message).toBe('Enter a valid email address');
    }
  });

  it('enforces password strength and matching confirmation', () => {
    const noNumber = registerSchema.safeParse({
      ...validPayload,
      password: 'PasswordOnly',
      confirmPassword: 'PasswordOnly',
    });
    expect(noNumber.success).toBe(false);

    const mismatch = registerSchema.safeParse({
      ...validPayload,
      confirmPassword: 'Password2',
    });
    expect(mismatch.success).toBe(false);
    if (!mismatch.success) {
      expect(mismatch.error.issues[0]?.path).toEqual(['confirmPassword']);
      expect(mismatch.error.issues[0]?.message).toBe('Passwords do not match');
    }
  });
});
