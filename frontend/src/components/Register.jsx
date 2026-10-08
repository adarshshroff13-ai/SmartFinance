import { API_URL } from "../config";
import { useState } from "react";

function Register({ onRegisterSuccess, onLogin }) {
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [message, setMessage] = useState("");
    const [loading, setLoading] = useState(false);

    const handleRegister = async (e) => {
        e.preventDefault();
        setMessage("");
        setLoading(true);

        try {
            const response = await fetch(`${API_URL}/auth/register`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    name,
                    email,
                    password
                })
            });

            const data = await response.json();

            if (!response.ok) {
                setMessage(data.message || "Registration failed");
                return;
            }

            setMessage("Registration successful! You can now login.");

            setTimeout(() => {
                onRegisterSuccess();
            }, 1000);
        } catch (error) {
            setMessage("Unable to connect to server");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                <h1>SmartFinance</h1>
                <p style={styles.subtitle}>Create your account</p>

                <h2>Register</h2>

                <form onSubmit={handleRegister}>
                    <input
                        type="text"
                        placeholder="Full Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <input
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                        style={styles.input}
                    />

                    <input
                        type="password"
                        placeholder="Password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        minLength="6"
                        style={styles.input}
                    />

                    <button
                        type="submit"
                        disabled={loading}
                        style={styles.button}
                    >
                        {loading ? "Creating account..." : "Register"}
                    </button>
                </form>

                {message && (
                    <p style={styles.message}>{message}</p>
                )}

                <p style={styles.loginText}>
                    Already have an account?
                    <button
                        onClick={onLogin}
                        style={styles.linkButton}
                    >
                        Login
                    </button>
                </p>
            </div>
        </div>
    );
}

const styles = {
    container: {
        minHeight: "100vh",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        background: "#f4f7fb"
    },
    card: {
        width: "380px",
        padding: "35px",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
        textAlign: "center"
    },
    subtitle: {
        color: "#666",
        marginBottom: "25px"
    },
    input: {
        width: "100%",
        padding: "12px",
        marginBottom: "15px",
        boxSizing: "border-box",
        border: "1px solid #ddd",
        borderRadius: "6px",
        fontSize: "15px"
    },
    button: {
        width: "100%",
        padding: "12px",
        border: "none",
        borderRadius: "6px",
        background: "#2563eb",
        color: "white",
        fontSize: "16px",
        cursor: "pointer"
    },
    message: {
        marginTop: "15px"
    },
    loginText: {
        marginTop: "20px",
        color: "#555"
    },
    linkButton: {
        border: "none",
        background: "none",
        color: "#2563eb",
        cursor: "pointer",
        marginLeft: "5px",
        fontSize: "14px"
    }
};

export default Register;