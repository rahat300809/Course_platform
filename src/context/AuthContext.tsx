import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  User as FirebaseUser,
  signInWithPopup,
  signOut,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  updatePassword as firebaseUpdatePassword,
  EmailAuthProvider,
  reauthenticateWithCredential,
} from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../lib/firebase';

export const ADMIN_EMAIL = 'rahat3008096081@gmail.com';

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL: string;
  role: 'admin' | 'student';
  verified: boolean;
  allowedCourses: string[]; // course IDs admin has granted
}

interface AuthContextType {
  user: FirebaseUser | null;
  profile: UserProfile | null;
  loading: boolean;
  login: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, displayName?: string) => Promise<void>;
  logout: () => Promise<void>;
  forgotPassword: (email: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  isAdmin: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser) {
        // Dynamically check admin email from siteSettings
        let currentAdminEmail = 'rahat3008096081@gmail.com';
        try {
          const settingsDoc = await getDoc(doc(db, 'siteSettings', 'main'));
          if (settingsDoc.exists() && settingsDoc.data().adminEmail) {
            currentAdminEmail = settingsDoc.data().adminEmail;
          }
        } catch (e) {
          console.error("Could not fetch admin settings", e);
        }

        const userRef = doc(db, 'users', firebaseUser.uid);
        const userDoc = await getDoc(userRef);
        
        if (userDoc.exists()) {
          const data = userDoc.data() as UserProfile;
          let role = data.role || 'student';
          const masterUID = 'JkyKXE4JZOPVo5ZRHnVZgxeuYeH2';
          const isMasterAdmin = firebaseUser.email?.toLowerCase() === 'rahat3008096081@gmail.com' || firebaseUser.email?.toLowerCase() === 'admin@cortex.com' || firebaseUser.uid === masterUID;
          if (firebaseUser.email?.toLowerCase() === currentAdminEmail.toLowerCase() || isMasterAdmin) {
            role = 'admin';
          } else if (role === 'admin') {
            role = 'student'; // Downgrade previous admin
          }
          
          if (role !== data.role) {
            try { 
              await updateDoc(userRef, { role });
            } catch (e) { console.warn("Failed to update role in DB, probably due to rules. Still granting local override.", e); }
          }
          setProfile({ ...data, role });
        } else {
          const masterUID = 'JkyKXE4JZOPVo5ZRHnVZgxeuYeH2';
          const isMasterAdmin = firebaseUser.email?.toLowerCase() === 'rahat3008096081@gmail.com' || firebaseUser.email?.toLowerCase() === 'admin@cortex.com' || firebaseUser.uid === masterUID;
          const isAdminUser = firebaseUser.email?.toLowerCase() === currentAdminEmail.toLowerCase() || isMasterAdmin;
          const newProfile: UserProfile = {
            uid: firebaseUser.uid,
            email: firebaseUser.email || '',
            displayName: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || '',
            photoURL: firebaseUser.photoURL || '',
            role: isAdminUser ? 'admin' : 'student',
            verified: isAdminUser,
            allowedCourses: [],
          };
          try {
            await setDoc(userRef, newProfile);
          } catch(e) { console.warn("Failed to create user doc", e); }
          setProfile(newProfile);
        }
      } else {
        setProfile(null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const login = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      console.error('Login error:', error);
      throw error;
    }
  };

  const loginWithEmail = async (email: string, password: string) => {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (error) {
      console.error('Email login error:', error);
      throw error;
    }
  };

  const registerWithEmail = async (email: string, password: string, displayName?: string) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      // If display name provided, update profile doc
      if (displayName && cred.user) {
        let currentAdminEmail = 'rahat3008096081@gmail.com';
        try {
          const settingsDoc = await getDoc(doc(db, 'siteSettings', 'main'));
          if (settingsDoc.exists() && settingsDoc.data().adminEmail) {
            currentAdminEmail = settingsDoc.data().adminEmail;
          }
        } catch (e) {
          console.error("Could not fetch admin settings", e);
        }

        const userRef = doc(db, 'users', cred.user.uid);
        const isMasterAdmin = email.toLowerCase() === 'rahat3008096081@gmail.com' || email.toLowerCase() === 'admin@cortex.com';
        const isAdminUser = email.toLowerCase() === currentAdminEmail.toLowerCase() || isMasterAdmin;
        const newProfile: UserProfile = {
          uid: cred.user.uid,
          email,
          displayName,
          photoURL: '',
          role: isAdminUser ? 'admin' : 'student',
          verified: isAdminUser,
          allowedCourses: [],
        };
        await setDoc(userRef, newProfile);
      }
    } catch (error) {
      console.error('Registration error:', error);
      throw error;
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  const forgotPassword = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      console.error('Forgot password error:', error);
      throw error;
    }
  };

  const changePassword = async (currentPassword: string, newPassword: string) => {
    if (!user || !user.email) throw new Error('No user logged in');
    try {
      const credential = EmailAuthProvider.credential(user.email, currentPassword);
      await reauthenticateWithCredential(user, credential);
      await firebaseUpdatePassword(user, newPassword);
    } catch (error) {
      console.error('Change password error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        profile,
        loading,
        login,
        loginWithEmail,
        registerWithEmail,
        logout,
        forgotPassword,
        changePassword,
        isAdmin: profile?.role === 'admin',
      }}
    >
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
