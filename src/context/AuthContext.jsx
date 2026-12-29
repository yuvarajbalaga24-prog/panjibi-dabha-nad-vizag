import { createContext, useContext, useEffect, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  updateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db, isFirebaseConfigured } from '../firebase/config';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [userRole, setUserRole] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isFirebaseConfigured || !auth) {
      setLoading(false);
      return;
    }

    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!firebaseUser) {
        setUser(null);
        setUserRole(null);
        setLoading(false);
        return;
      }
      setUser(firebaseUser);
      try {
        const tokenRes = await firebaseUser.getIdTokenResult();
        if (tokenRes.claims?.admin === true) {
          setUserRole('admin');
        } else if (db) {
          const userSnap = await getDoc(doc(db, 'users', firebaseUser.uid));
          setUserRole(userSnap.exists() ? userSnap.data().role || 'customer' : 'customer');
        } else {
          setUserRole('customer');
        }
      } catch {
        setUserRole('customer');
      } finally {
        setLoading(false);
      }
    });

    return () => unsub();
  }, []);

  async function login(email, password) {
    if (!auth) throw new Error('Firebase Auth is not configured.');
    return signInWithEmailAndPassword(auth, email, password);
  }

  async function registerCustomer({ name, email, password, phone, birthday }) {
    if (!auth || !db) throw new Error('Firebase is not configured.');
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(cred.user, { displayName: name });
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      name,
      email,
      phone: phone || '',
      birthday: birthday || '',
      role: 'customer',
      createdAt: serverTimestamp(),
    });
    return cred.user;
  }

  async function logout() {
    if (!auth) return;
    await signOut(auth);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        userRole,
        isAdmin: userRole === 'admin',
        loading,
        login,
        registerCustomer,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
