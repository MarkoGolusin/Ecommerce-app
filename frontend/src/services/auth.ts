
const API_BASE_URL =
  import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export interface User {
  id: number;
  name: string;
  email: string;
  createdAt: string;
}

interface AuthResponse {
  success: boolean;
  message?: string;
  data?: {
    user: User;
  };
}

async function authRequest(
  endpoint: string,
  options: RequestInit = {},
): Promise<AuthResponse> {
  const response = await fetch(`${API_BASE_URL}/auth${endpoint}`, {
    ...options,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
  });

  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(result.message || 'Authentication failed');
  }

  return result;
}

export const authApi = {
  async register(data: {
    name: string;
    email: string;
    password: string;
  }): Promise<User> {
    const result = await authRequest('/register', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return result.data!.user;
  },

  async login(data: {
    email: string;
    password: string;
  }): Promise<User> {
    const result = await authRequest('/login', {
      method: 'POST',
      body: JSON.stringify(data),
    });

    return result.data!.user;
  },

  async logout(): Promise<void> {
    await authRequest('/logout', {
      method: 'POST',
    });
  },

  async getCurrentUser(): Promise<User | null> {
    try {
      const result = await authRequest('/me');
      return result.data!.user;
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === 'Authentication required'
      ) {
        return null;
      }

      // An expired or invalid token also means the user
      // needs to authenticate again.
      if (
        error instanceof Error &&
        (
          error.message.includes('expired') ||
          error.message.includes('Invalid')
        )
      ) {
        return null;
      }

      throw error;
    }
  },
};
