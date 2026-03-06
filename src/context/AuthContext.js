'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { getSupabaseBrowserClient } from '@/lib/supabase-browser';

const AuthContext = createContext({});

export function AuthProvider({ children }) {
    const [user, setUser] = useState(null);
    const [profile, setProfile] = useState(null);
    const [loading, setLoading] = useState(true);
    const supabase = getSupabaseBrowserClient();

    const fetchProfile = async (userId) => {
        try {
            const { data, error } = await supabase
                .from('profiles')
                .select('*')
                .eq('id', userId)
                .maybeSingle();

            if (error) {
                console.warn("Profile fetch warning:", error.message);
                setProfile(null);
                return;
            }
            setProfile(data);
        } catch (err) {
            console.error("Profile fetch error:", err);
            setProfile(null);
        }
    };

    useEffect(() => {
        let mounted = true;

        const { data: { subscription } } = supabase.auth.onAuthStateChange(
            (event, session) => {
                if (!mounted) return;

                const currentUser = session?.user ?? null;
                setUser(currentUser);

                if (currentUser) {
                    // Defer profile fetch to avoid Supabase internal auth token lock deadlock.
                    // onAuthStateChange holds a lock, and making another Supabase request
                    // inside this callback conflicts with it.
                    setTimeout(() => {
                        if (!mounted) return;
                        fetchProfile(currentUser.id).finally(() => {
                            if (mounted) setLoading(false);
                        });
                    }, 0);
                } else {
                    setProfile(null);
                    setLoading(false);
                }
            }
        );

        // Fallback: Ensure loading is always set to false even if Supabase hangs
        const timeout = setTimeout(() => {
            if (mounted && loading) {
                console.warn("AuthContext initialization timed out, forcing loading false");
                setLoading(false);
            }
        }, 6000);

        return () => {
            mounted = false;
            clearTimeout(timeout);
            subscription.unsubscribe();
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const signUp = async (email, password, fullName) => {
        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName },
            },
        });
        return { data, error };
    };

    const signIn = async (email, password) => {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });
        return { data, error };
    };

    const signOut = async () => {
        const { error } = await supabase.auth.signOut();
        if (!error) {
            setUser(null);
            setProfile(null);
        }
        return { error };
    };

    return (
        <AuthContext.Provider
            value={{ user, profile, loading, signUp, signIn, signOut, supabase }}
        >
            {children}
        </AuthContext.Provider>
    );
}

export const useAuth = () => useContext(AuthContext);
