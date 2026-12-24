 import { initializeApp } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAF_siGwkyvZw5ki4cgGq91r-lITbKl8Yg",
  authDomain: "kmclu-hub.firebaseapp.com",
  projectId: "kmclu-hub",
  storageBucket: "kmclu-hub.firebasestorage.app",
  messagingSenderId: "525429515647",
  appId: "1:525429515647:web:6e1e6d0860d57bfdcf264a",
  measurementId: "G-DC9VYS1BXG"
};

export const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
