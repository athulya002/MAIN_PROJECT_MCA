import { useState } from "react";
import LandingPage from "./LandingPage";
import { LoginPage, RegisterPage } from "./AuthPages";
import Dashboard from "./Dashboard";

export default function App() {
  const [page, setPage] = useState("landing"); // landing | login | register | dashboard
  const [auth, setAuth] = useState(null);

  const handleLogin = (authData) => {
    setAuth(authData);
    setPage("dashboard");
  };

  const handleLogout = () => {
    setAuth(null);
    setPage("landing");
  };

  if (page === "landing") return (
    <LandingPage
      onLogin={() => setPage("login")}
      onRegister={() => setPage("register")}
    />
  );

  if (page === "login") return (
    <LoginPage
      onLogin={handleLogin}
      onSwitch={() => setPage("register")}
      onBack={() => setPage("landing")}
    />
  );

  if (page === "register") return (
    <RegisterPage
      onSuccess={() => setPage("login")}
      onSwitch={() => setPage("login")}
      onBack={() => setPage("landing")}
    />
  );

  if (page === "dashboard") return (
    <Dashboard auth={auth} onLogout={handleLogout} />
  );

  return null;
}
