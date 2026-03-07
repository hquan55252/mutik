/**
 * User domain types — single source of truth.
 * Previously split between features/auth/types.ts and types/contracts.ts.
 */

export interface User {
  id: string;
  email: string;
  displayName: string;
  avatar?: string;
  spotifyConnected: boolean;
  onboardingCompleted: boolean;
  createdAt: string;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

export interface LoginCredentials {
  email: string;
  password: string;
}

export interface RegisterCredentials {
  email: string;
  password: string;
  displayName: string;
}

export interface AuthResponse {
  success: boolean;
  user?: User;
  token?: string;
  error?: string;
}
