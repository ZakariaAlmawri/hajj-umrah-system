import React, { createContext, useContext, useState, useEffect } from 'react';
import apiService from '../utils/api';

const AuthContext = createContext();

export const useAuth = () => {
  return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  // -->> إضافة جديدة: لتخزين صلاحيات المستخدم
  const [permissions, setPermissions] = useState(new Set());

 useEffect(() => {
    checkAuthStatus();
  }, []);

  const checkAuthStatus = async () => {
    try {
      // جلب الصلاحيات المحفوظة من الجلسة السابقة لتجنب وميض الواجهة
      const storedPermissions = localStorage.getItem('permissions');
      if (storedPermissions) {
        setPermissions(new Set(JSON.parse(storedPermissions)));
      }
      
      // -->> كود التتبع المضاف <<--
      console.log('--- [1] يتم الآن استدعاء checkSession API');
      const response = await apiService.checkSession();
      console.log('--- [2] تم استلام استجابة من الـ API:', response);
      // نهاية كود التتبع

      if (response.authenticated && response.user) {
        // -->> كود التتبع المضاف <<--
        console.log('--- [3] القرار: المستخدم مسجل دخوله. يتم تحديث الحالة.');
        // نهاية كود التتبع
        setUser(response.user);
        setIsAuthenticated(true);
        // تحديث الصلاحيات من الخادم وحفظها
        const perms = new Set(response.user.permissions || []);
        setPermissions(perms);
        localStorage.setItem('permissions', JSON.stringify(Array.from(perms)));
      } else {
        // -->> كود التتبع المضاف <<--
        console.log('--- [3] القرار: المستخدم ليس مسجل دخوله. يتم تحديث الحالة.');
        // نهاية كود التتبع
        // تنظيف كل شيء عند عدم وجود جلسة
        setUser(null);
        setIsAuthenticated(false);
        setPermissions(new Set());
        localStorage.clear();
      }
    } catch (error) {
      console.error('Auth check failed:', error);
      setUser(null);
      setIsAuthenticated(false);
      setPermissions(new Set());
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  };

  const login = async (credentials) => {
    try {
      const response = await apiService.login(credentials);
      if (response.user) {
        setUser(response.user);
        setIsAuthenticated(true);
        
        const perms = new Set(response.user.permissions || []);
        setPermissions(perms);
        localStorage.setItem('permissions', JSON.stringify(Array.from(perms)));
        localStorage.setItem('username', response.user.username);
        
        return { success: true, user: response.user };
      }
      return { success: false, error: 'Login failed' };
    } catch (error) {
      console.error('Login failed:', error);
      return { success: false, error: error.message };
    }
  };

  const logout = async () => {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout failed:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
      setPermissions(new Set());
      localStorage.clear();
    }
  };

  const hasPermission = (permissionName) => {
    return permissions.has(permissionName);
  };

  const value = {
    user,
    isAuthenticated,
    loading,
    permissions,
    hasPermission,
    login,
    logout,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};