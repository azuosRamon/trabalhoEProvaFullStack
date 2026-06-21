import React, { createContext, useState, useEffect, useContext } from 'react';
import api, { setAccessToken } from '../services/api';

const AuthContext = createContext({});

const decodeJWT = (token) =>{
    try {
        const base64Url = token.split('.')[1];
        const base64 = base64Url.replace(/-/g,'+').replace(/_/,'/');
        const jsonPayload = decodeURIComponent(
            window.atob(base64)
            .split('')
            .map((c)=> '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
            .join('')
        );
        return JSON.parse(jsonPayload);
    } catch(error){
        return null;
    }
};

export const AuthProvider = ({ children }) =>{
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(()=>{
        const iniciarlizarSessao = async ()=>{
            try {
                const response = await api.post('/user/refresh');
                const token = response.data.acessToken;

                setAccessToken(token);
                const dadosUsuario = decodeJWT(token);
                setUser(dadosUsuario);
            } catch(error) {
                setUser(null);
            } finally {
                setLoading(false);
            }
        };

        iniciarlizarSessao();
    }, []);


    const login = async(email, password) =>{
        try {
            const response = await api.post('user/login', {email, password});
            const token = response.data.acessToken;

            setAccessToken(token);
            const dadosUsuario = decodeJWT(token);
            const buscarDadosDoUsuarioLogado = await api.get(`/user/${dadosUsuario.email}`);
            setUser({...dadosUsuario, nome: buscarDadosDoUsuarioLogado?.data?.nome})
            return { success: true}
        } catch(error){
            const mensagem = error.response?.data?.mensagem || error.response?.data?.erro || 'Erro ao fazer login';
            return {success: false, message: mensagem}
        }
    };

    const cadastro = async (nome, email, password, role = 'user') =>{
        try {
            await api.post('/user/cadastro',  {nome, email, password, role});
            return {success: true};
        } catch (error) {
            const mensagem = error.response?.data?.mensagem || error.response?.data?.erro || 'Erro ao realizar o cadastro';
            return {success: false, message: mensagem};
        }
    };

    const logout = async () =>{
        try {
            await api.post('/user/logout')
        } catch(error){
            console.error('Erro ao deslogar do backend: ', error)
        } finally{
                setAccessToken('');
                setUser(null);
        }
    };
    
    return (
        <AuthContext.Provider value={{user, loading, login, logout, cadastro, isAdmin: user?.role === 'admin'}}>
            {children}
        </AuthContext.Provider>
    );
};


export const useAuth = () => useContext(AuthContext);