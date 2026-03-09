import React, { createContext, useState, useContext, ReactNode } from 'react';
import { User, Tenant, Subscription, UserRole } from '../types';
import { authenticateUser } from '../services/mockApiService';
import { initDB, closeDB, GLOBAL_DB_NAME } from '../services/dbService';


interface AuthContextType {
  user: User | null;
  tenant: Tenant | null;
  subscription: Subscription | null;
  login: (username: string, password: string) => Promise<User | null>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [subscription, setSubscription] = useState<Subscription | null>(null);

  const login = async (username: string, password: string): Promise<User | null> => {
    const authResult = await authenticateUser(username, password);
    
    if (authResult) {
      const { user: authUser, tenant: authTenant, subscription: authSubscription } = authResult;

      if (authUser.role === UserRole.CONFIGURATOR) {
          await initDB(GLOBAL_DB_NAME);
      } else if (authTenant) {
          await initDB(authTenant.databaseName);
      } else {
          // No tenant found for a regular user, login fails.
          return null;
      }
      
      setUser(authUser);
      setTenant(authTenant);
      setSubscription(authSubscription);
      return authUser;
    }
    
    return null;
  };

  const logout = async () => {
    setUser(null);
    setTenant(null);
    setSubscription(null);
    closeDB();
    // Re-initialize global DB for the login screen
    await initDB(GLOBAL_DB_NAME);
  };

  return (
    <AuthContext.Provider value={{ user, tenant, subscription, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};