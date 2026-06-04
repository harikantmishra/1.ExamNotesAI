// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import {getAuth, GoogleAuthProvider} from "firebase/auth"
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_APIKEY,
  authDomain: "authexamnotes-1a394.firebaseapp.com",
  projectId: "authexamnotes-1a394",
  storageBucket: "authexamnotes-1a394.firebasestorage.app",
  messagingSenderId: "803296362602",
  appId: "1:803296362602:web:714d7ae5d146e8dc7fca13"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const auth = getAuth(app)

const provider =  new GoogleAuthProvider()
provider.setCustomParameters({
  prompt: "select_account",
})

export {auth,provider}
