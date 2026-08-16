import { createContext } from 'react';

export interface User {
  name: string;
  email: string;
}

export interface UserContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  logout: () => void;
}

export const UserContext = createContext<UserContextValue | undefined>(
  undefined,
);
