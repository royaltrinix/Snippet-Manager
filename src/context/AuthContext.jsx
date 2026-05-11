import { createContext, useState, useEffect, useContext } from 'react'
import { supabase } from "../services/supabaseClient"

const AuthContext = createContext();



export const AuthContextProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const checkUser = async () => {
            try{
                const { data: { session }} = await supabase.auth.getSession();
                setUser(session?.user || null);
            }catch(error){
                console.error("Error checking session:", error);
            }finally{
                setLoading(false)
            }
        }
        checkUser();
        const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
            setUser(session?.user || null);
        });
        return () => subscription.unsubscribe()
    },[])

    // SIGN UP
    const signUpNewUser = async (email,password) => {
        try{
            const { data,error } = await supabase.auth.signUp({
                email: email,
                password: password,
            });
            if(error) throw error;
            setUser(data.user);
            alert('Check your email for verification link');
            return { success: true, data };
        }catch(error){
            console.error("there was a problem signing up: ", error);
            return { success: false, error };
        }
    }

    // LOGIN
    const login = async (email, password) => {
        try{
            const {data, error} = await supabase.auth.signInWithPassword({
                email: email,
                password: password,
            });
            if (error) throw error;
            setUser(data.user)
            return { success: true, data };
        }catch(error){
            console.error("an error occured: ", error )
            return { success: false, error };
        }
    }

    // SIGNOUT
    const signOut = async() =>{
        try{
            const {error} = await supabase.auth.signOut();
            if (error) throw error;
            setUser(null);
            return { success: true};
        }catch(error){
            console.error("there was an error: ", error);
            return { success: false, error };
        }
    }

    return(
        <AuthContext.Provider value={{user,loading,signOut,signUpNewUser,login}}>{children}</AuthContext.Provider>
    )
}

export const useAuth = () => {
    return useContext(AuthContext)
}

