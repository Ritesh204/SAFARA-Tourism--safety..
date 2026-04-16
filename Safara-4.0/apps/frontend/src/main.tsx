import { createRoot } from "react-dom/client";
import App from "./App";
import "./index.css";
import { UserDataProvider } from "./context/UserDataContext";
import { GoogleOAuthProvider } from '@react-oauth/google';

const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID || "500000000000-dummy.apps.googleusercontent.com";

createRoot(document.getElementById("root")!).render(
  <GoogleOAuthProvider clientId={clientId}>
    <UserDataProvider>
      <App />
    </UserDataProvider>
  </GoogleOAuthProvider>
);
