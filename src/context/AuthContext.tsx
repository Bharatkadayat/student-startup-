
"use client";

import type { User, UserRole } from '@/lib/types';
import { mockUsers } // Still used for some initial data like student ideas, mentor assignments etc.
from '@/lib/mock-data'; 
import { useRouter, usePathname } from 'next/navigation';
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  signOut, 
  User as FirebaseUser 
} from "firebase/auth";
import { auth as firebaseAuth, db } from '@/lib/firebase'; // Renamed auth to firebaseAuth
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";

interface AuthContextType {
  currentUser: User | null;
  firebaseUser: FirebaseUser | null;
  login: (email: string, password_DO_NOT_USE: string, selectedRole: UserRole) => Promise<boolean>; // password_DO_NOT_USE is a placeholder as per original mock
  logout: () => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Helper function to get user profile from Firestore or create a default one
async function getUserProfileFromFirestore(uid: string, email: string | null, displayName?: string | null): Promise<User | null> {
  console.log('[AuthContext] getUserProfileFromFirestore: Attempting to fetch profile for UID:', uid);
  if (!uid) return null;

  const userDocRef = doc(db, "users", uid);
  try {
    const docSnap = await getDoc(userDocRef);
    if (docSnap.exists()) {
      const userData = docSnap.data();
      console.log('[AuthContext] getUserProfileFromFirestore: Firestore document found for UID:', uid, userData);
      return {
        id: uid,
        name: userData.name || email?.split('@')[0] || 'Nexus User',
        email: userData.email || email || '',
        role: userData.role || 'student', // Default to student if role is missing
        // Include other fields from your User type if they exist in Firestore
        avatarDataUrl: userData.avatarDataUrl || null,
        roleSpecificTitle: userData.roleSpecificTitle || '',
        bio: userData.bio || '',
        university: userData.university || '',
        major: userData.major || '',
        skills: userData.skills || '',
        interests: userData.interests || '',
      };
    } else {
      console.log('[AuthContext] getUserProfileFromFirestore: No Firestore document for UID:', uid, '- Creating default profile.');
      // If user exists in Firebase Auth but not Firestore, create a default profile
      const defaultName = displayName || email?.split('@')[0] || 'New User';
      const defaultRole: UserRole = 'student'; // Default new users to student
      const newUserProfile: User = {
        id: uid,
        name: defaultName,
        email: email || '',
        role: defaultRole,
        createdAt: serverTimestamp(), // Add a timestamp
      };
      await setDoc(userDocRef, newUserProfile);
      console.log('[AuthContext] getUserProfileFromFirestore: Default profile created in Firestore for UID:', uid, newUserProfile);
      return newUserProfile;
    }
  } catch (error) {
    console.error("[AuthContext] getUserProfileFromFirestore: Error fetching/creating user profile from Firestore:", error);
    return null;
  }
}


export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();
  const pathname = usePathname(); 

  useEffect(() => {
    console.log('[AuthContext] useEffect: Setting up onAuthStateChanged listener.');
    const unsubscribe = onAuthStateChanged(firebaseAuth, async (fbUser) => {
      console.log('[AuthContext] onAuthStateChanged: Firebase user state changed:', fbUser ? fbUser.uid : 'null');
      if (fbUser) {
        setFirebaseUser(fbUser);
        const userProfile = await getUserProfileFromFirestore(fbUser.uid, fbUser.email, fbUser.displayName);
        if (userProfile) {
          setCurrentUser(userProfile);
          console.log('[AuthContext] onAuthStateChanged: currentUser set from Firestore profile:', userProfile);
        } else {
          // This case might happen if getUserProfileFromFirestore returns null due to an error
          // or if we decide not to create a default profile synchronously here.
          console.warn('[AuthContext] onAuthStateChanged: No user profile retrieved from Firestore for authenticated user:', fbUser.uid);
          setCurrentUser(null); // Or handle as an error/incomplete profile state
        }
      } else {
        setFirebaseUser(null);
        setCurrentUser(null);
        try {
          localStorage.removeItem('currentUser'); // Keep this for consistency, though primarily driven by Firebase now
        } catch (error) {
            console.error("[AuthContext] Error removing user from localStorage on logout:", error);
        }
        console.log('[AuthContext] onAuthStateChanged: User logged out, currentUser set to null.');
      }
      setLoading(false);
      console.log('[AuthContext] onAuthStateChanged: Loading set to false.');
    });

    return () => {
      console.log('[AuthContext] useEffect: Cleaning up onAuthStateChanged listener.');
      unsubscribe();
    }
  }, []);

  const login = async (email: string, password?: string, selectedRole?: UserRole): Promise<boolean> => {
    console.log('[AuthContext] login: Attempting login with Email:', email, 'Selected Role:', selectedRole);
    if (!password) { // Handle case where password might not be provided if only email/role used before
        console.error('[AuthContext] login: Password not provided.');
        setError("Password is required."); // Assuming setError is a local state in LoginForm
        setLoading(false); // Assuming setIsLoading is local state in LoginForm
        return false;
    }
    if (!selectedRole) {
        console.error('[AuthContext] login: Role not selected.');
        // Potentially set an error state for the form here
        return false;
    }

    setLoading(true);
    try {
      const userCredential = await signInWithEmailAndPassword(firebaseAuth, email, password);
      const fbUser = userCredential.user;
      console.log('[AuthContext] login: Firebase signInWithEmailAndPassword successful. UID:', fbUser.uid, 'Email:', fbUser.email);

      // Fetch profile directly after successful Firebase auth to ensure we have the role
      const firestoreUser = await getUserProfileFromFirestore(fbUser.uid, fbUser.email, fbUser.displayName);
      console.log('[AuthContext] login: Fetched Firestore user profile:', firestoreUser);

      if (firestoreUser && firestoreUser.role) {
        console.log(`[AuthContext] login: Role check. Firestore role: '${firestoreUser.role}', Selected role: '${selectedRole}'`);
        // Case-insensitive role comparison for robustness
        if (firestoreUser.role.toLowerCase() !== selectedRole.toLowerCase()) {
          console.warn('[AuthContext] login: Role mismatch. Signing out.');
          await signOut(firebaseAuth); // Sign out the Firebase user due to role mismatch
          // setError("Login Failed. The role selected does not match the role associated with this account."); // Use a more specific error for role mismatch
          setLoading(false);
          return false; // Role mismatch
        }
        
        // If roles match, onAuthStateChanged should handle setting currentUser.
        // For immediate UI update & redirection, we can set it here too.
        setCurrentUser(firestoreUser); 
        localStorage.setItem('currentUser', JSON.stringify(firestoreUser)); // Keep localStorage for profile page persistence for now
        console.log('[AuthContext] login: Roles matched. currentUser set:', firestoreUser);


        setLoading(false);
        const searchParams = new URLSearchParams(window.location.search);
        const redirectPath = searchParams.get('redirect');

        if (redirectPath) {
          router.push(redirectPath);
        } else {
          switch (firestoreUser.role) {
            case 'student': router.push('/student/dashboard'); break;
            case 'mentor': router.push('/mentor/dashboard'); break;
            case 'admin': router.push('/admin/user-management'); break;
            default: router.push('/');
          }
        }
        return true;
      } else {
        console.error('[AuthContext] login: Firestore user profile not found or role missing after successful Firebase auth for UID:', fbUser.uid);
        await signOut(firebaseAuth); // Sign out if Firestore profile is problematic
        setLoading(false);
        // setError("Login Failed. User profile not found or incomplete in the database.");
        return false;
      }
    } catch (error: any) {
      console.error("[AuthContext] login: Firebase signInWithEmailAndPassword error:", error.code, error.message);
      setLoading(false);
      // setError(mapAuthCodeToMessage(error.code)); // mapAuthCodeToMessage would be a helper to give user-friendly errors
      return false;
    }
  };

  const logout = async () => {
    console.log('[AuthContext] logout: Attempting sign out.');
    try {
      await signOut(firebaseAuth);
      // onAuthStateChanged will handle setting currentUser and firebaseUser to null
      // and removing from localStorage
      console.log('[AuthContext] logout: Sign out successful.');
      router.push('/'); 
    } catch (error) {
        console.error("[AuthContext] logout: Error signing out:", error);
    } finally {
        setLoading(false); // Ensure loading is false even if signout has issues internally
    }
  };

  return (
    <AuthContext.Provider value={{ currentUser, firebaseUser, login, logout, loading }}>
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


function setError(arg0: string) {
  throw new Error('Function not implemented.');
}
// Helper to map Firebase error codes to user-friendly messages (optional)
// function mapAuthCodeToMessage(code: string): string {
//   switch (code) {
//     case 'auth/user-not-found':
//     case 'auth/wrong-password':
//       return 'Invalid email or password.';
//     case 'auth/invalid-email':
//       return 'Please enter a valid email address.';
//     default:
//       return 'Login failed. Please try again.';
//   }
// }
