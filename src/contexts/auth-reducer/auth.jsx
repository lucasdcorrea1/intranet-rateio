import React, { createContext, useContext, useReducer } from 'react';
import { LOGIN, LOGOUT } from './actions';
import api from 'utils/api';

// Estado inicial
const initialState = {
  isLoggedIn: false,
  user: null,
  token: null,
  isInitialized: false
};

// Função inicializadora (lazy initializer)
const init = (initialState) => {
  const storedToken = localStorage.getItem('authToken');
  if (storedToken) {
    api.defaults.headers['Authorization'] = `Bearer ${storedToken}`;
    return {
      ...initialState,
      isLoggedIn: true,
      token: storedToken,
      user: JSON.parse(localStorage.getItem('user')),
      isInitialized: true
    };
  }
  return { ...initialState, isInitialized: true };
};

// Cria o contexto
const AuthContext = createContext();

// Reducer para atualizar o estado
const authReducer = (state, action) => {
  switch (action.type) {
    case LOGIN: {
      const { user, token } = action.payload;
      const newState = {
        ...state,
        isLoggedIn: true,
        user,
        token,
        isInitialized: true
      };
      console.log('Novo state (LOGIN):', newState);
      return newState;
    }
    case LOGOUT: {
      const logoutState = {
        ...state,
        isLoggedIn: false,
        user: null,
        token: null,
        isInitialized: true
      };
      console.log('Novo state (LOGOUT):', logoutState);
      return logoutState;
    }
    default:
      return state;
  }
};

// Fornece o contexto de autenticação
export const AuthProvider = ({ children }) => {
  // Usa o lazy initializer para que o estado seja criado com os dados do localStorage, se houver
  const [state, dispatch] = useReducer(authReducer, initialState, init);

  // Função de login
  const login = async (email, password) => {
    try {
      const response = await api.post('/api/v1/auth/login', { email, password });
      const { token, user } = response.data;
      
      localStorage.setItem('authToken', token);
      localStorage.setItem('user', JSON.stringify(user));
      api.defaults.headers['Authorization'] = `Bearer ${token}`;
      
      dispatch({ type: LOGIN, payload: { user, token } });
    } catch (error) {
      console.error("Erro ao realizar login:", error);
    }
  };

  // Função de logout
  const logout = () => {
    localStorage.removeItem('authToken');
    localStorage.removeItem('user');
    api.defaults.headers['Authorization'] = '';
    dispatch({ type: LOGOUT });
  };

  return (
    <AuthContext.Provider value={{ state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
};

// Hook para acessar o contexto de autenticação
export const useAuth = () => useContext(AuthContext);
