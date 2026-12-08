import { useCallback, useEffect, useState } from "react";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard.tsx";
import {
    clearToken,
    getToken,
    setToken,
    removeUser,
    isTokenExpired,
    getTokenRemainingTime, setUser,
} from "./auth/token";

function consumeOAuthHashToken(): void {
    if (!window.location.hash) {
        return;
    }

    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = hashParams.get("token");
    const name = hashParams.get("name");

    if (!token) {
        return;
    }

    setToken(token);
    if (name) {
        setUser(name);
    }
    window.history.replaceState(
        null,
        "",
        window.location.pathname + window.location.search
    );
}

export default function App() {
    const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
        consumeOAuthHashToken();

        if (isTokenExpired()) {
            clearToken();
            removeUser();
            return false;
        }
        return !!getToken();
    });

    const handleLogout = useCallback(() => {
        void fetch("/logout", {
            method: "POST",
            credentials: "include",
        })
            .catch((error: unknown) => {
                console.error("Backend logout request failed:", error);
            })
            .finally(() => {
                clearToken();
                removeUser();
                setIsLoggedIn(false);
            });
    }, []);

    useEffect(() => {
        if (!isLoggedIn) return;

        const remainingTime = getTokenRemainingTime();

        if (remainingTime > 0) {
            const timer = setTimeout(() => {
                alert("Session expired");
                handleLogout();
            }, remainingTime);

            return () => clearTimeout(timer);
        } else {
            const fallbackTimer = setTimeout(() => {
                handleLogout();
            }, 0);

            return () => clearTimeout(fallbackTimer);
        }
    }, [isLoggedIn, handleLogout]);

    const handleLoginSuccess = () => {
        setIsLoggedIn(true);
    };

    return (
        <>
            {isLoggedIn ? (
                <Dashboard onLogout={handleLogout} />
            ) : (
                <LoginPage onLoginSuccess={handleLoginSuccess} />
            )}
        </>
    );
}