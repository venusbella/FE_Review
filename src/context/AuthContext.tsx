import React, { createContext, useState, useEffect, useContext, type ReactNode } from 'react';
import { jwtDecode, type JwtPayload } from 'jwt-decode'; 

interface CustomJwtPayload extends JwtPayload {
    name: string; 
}


interface AuthContextType {
    isAuthenticated: boolean;
    userName: string;
    login: (token: string) => void;
    logout: () => void;
}


const defaultAuthContext: AuthContextType = {
    isAuthenticated: false,
    userName: '',
    login: () => {},
    logout: () => {},
};


const AuthContext = createContext<AuthContextType>(defaultAuthContext);

export const useAuth = () => useContext(AuthContext);


interface AuthProviderProps {
    children: ReactNode; 
}


export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
    const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
    const [userName, setUserName] = useState<string>('');

    const decodeToken = (token: string): boolean => {
        try {
            const payload = jwtDecode<CustomJwtPayload>(token); 
            setUserName(payload.name); 
            return true;
        } catch (error) {
            console.error("Token inválido o expirado:", error);
            return false;
        }
    };

    useEffect(() => {
        const token = sessionStorage.getItem('authToken');
        if (token && decodeToken(token)) {
            setIsAuthenticated(true);
        } else {
            sessionStorage.removeItem('authToken'); 
            setIsAuthenticated(false);
        }
    }, []);

    const login = (token: string) => {
        sessionStorage.setItem('authToken', token);
        if (decodeToken(token)) {
             setIsAuthenticated(true);
        }
    };

    const logout = () => {
        sessionStorage.removeItem('authToken');
        setIsAuthenticated(false);
        setUserName('');
    };

    return (
        <AuthContext.Provider value={{ isAuthenticated, userName, login, logout }}>
            {children}
        </AuthContext.Provider>
    );
};