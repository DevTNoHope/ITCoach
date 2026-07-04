import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  signIn, 
  signUp, 
  confirmSignUp, 
  signOut, 
  getCurrentUser, 
  fetchUserAttributes,
  fetchAuthSession
} from 'aws-amplify/auth';

interface User {
  userId: string;
  email: string;
  name: string;
  token?: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (email: string, password: string, name: string) => Promise<any>;
  confirmRegister: (email: string, code: string) => Promise<void>;
  logout: () => Promise<void>;
  checkUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const checkUser = async (): Promise<User | null> => {
    try {
      setLoading(true);
      const cognitoUser = await getCurrentUser();
      const attributes = await fetchUserAttributes();
      const session = await fetchAuthSession();
      const token = session.tokens?.idToken?.toString();
      
      const userData: User = {
        userId: cognitoUser.userId,
        email: attributes.email || '',
        name: attributes.name || '',
        token: token
      };
      
      setUser(userData);
      return userData;
    } catch (error) {
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkUser();
  }, []);

  const login = async (email: string, password: string): Promise<User> => {
    setLoading(true);
    try {
      const result = await signIn({ username: email, password });
      if (result.nextStep?.signInStep === 'CONFIRM_SIGN_UP') {
        throw new Error('CONFIRM_SIGN_UP_REQUIRED');
      }
      const currentUser = await checkUser();
      if (!currentUser) throw new Error('Failed to retrieve user session');
      
      // Đồng bộ user sang DynamoDB
      await syncUserToDynamoDB(currentUser.userId, currentUser.email, currentUser.name);
      
      return currentUser;
    } catch (error) {
      setLoading(false);
      throw error;
    }
  };

  const register = async (email: string, password: string, name: string) => {
    try {
      const result = await signUp({
        username: email,
        password,
        options: {
          userAttributes: {
            email,
            name
          }
        }
      });
      return result;
    } catch (error) {
      throw error;
    }
  };

  // Đồng bộ thông tin user từ Cognito sang DynamoDB qua API Gateway
  const syncUserToDynamoDB = async (userId: string, email: string, name: string) => {
    const apiUrl = import.meta.env.VITE_API_URL;
    if (!apiUrl) {
      console.warn("API URL is not defined, skipping DynamoDB sync.");
      return;
    }
    
    try {
      const response = await fetch(`${apiUrl}/auth`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          userId,
          email,
          name
        })
      });
      
      if (!response.ok) {
        throw new Error(`Sync failed with status ${response.status}`);
      }
      
      const data = await response.json();
      console.log('User synced to DynamoDB successfully:', data);
    } catch (error) {
      console.error('Error syncing user to DynamoDB:', error);
    }
  };

  const confirmRegister = async (email: string, code: string) => {
    setLoading(true);
    try {
      await confirmSignUp({ username: email, confirmationCode: code });
      
      // Đăng nhập tạm hoặc lấy session để lấy userId và đồng bộ sang database
      // Vì confirmSignUp không trả về session, ta khuyến khích user đăng nhập sau khi confirm
      // Nhưng để tối ưu, ta có thể sync user ngay khi họ confirm thành công bằng cách tạo bản ghi tạm
      // Ở đây, ta sẽ cố gắng đồng bộ trong quá trình đăng nhập lần đầu tiên của user
      // Hoặc nếu Cognito có user ID, ta sync sau khi họ login lần đầu.
      console.log('Confirm sign up successful.');
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await signOut();
      setUser(null);
    } catch (error) {
      console.error('Error signing out:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, confirmRegister, logout, checkUser }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
