import { useState } from "react";
import Dashboard from "./components/Dashboard";
import Login from "./components/Login";
import Register from "./components/Register";

function App() {
    const [page, setPage] = useState(
        localStorage.getItem("token") ? "dashboard" : "login"
    );

    const handleLogin = () => {
        setPage("dashboard");
    };

    const handleLogout = () => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setPage("login");
    };

    const handleRegister = () => {
        setPage("login");
    };

    if (page === "register") {
        return (
            <Register
                onRegisterSuccess={handleRegister}
                onLogin={() => setPage("login")}
            />
        );
    }

    if (page === "login") {
        return (
            <Login
                onLogin={handleLogin}
                onRegister={() => setPage("register")}
            />
        );
    }

    return (
        <div>
            <button
                onClick={handleLogout}
                style={{
                    position: "fixed",
                    top: "20px",
                    right: "20px",
                    zIndex: 1000,
                    padding: "10px 18px",
                    background: "#dc2626",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer"
                }}
            >
                Logout
            </button>

            <Dashboard />
        </div>
    );
}

export default App;