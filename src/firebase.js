import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth, GoogleAuthProvider } from "firebase/auth";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAikjJ48_5ZylIqwU9wqBYITlN8tBwv-cA",
  authDomain: "civic-fix-ai.firebaseapp.com",
  projectId: "civic-fix-ai",
  storageBucket: "civic-fix-ai.firebasestorage.app",
  messagingSenderId: "193739900000",
  appId: "1:193739900000:web:69f516c600ff0fbbc92f05",
  measurementId: "G-3H3D0EC910",
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const storage = getStorage(app);