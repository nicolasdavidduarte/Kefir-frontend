import { useCallback, useEffect, useRef, useState } from "react";
import LoginPage from "./pages/LoginPage";
import Dashboard from "./pages/Dashboard.tsx";
import {
    clearToken,
    getToken,
    setToken,
    removeUser,
    isTokenExpired,
    getTokenRemainingTime,
    setUser,
} from "./auth/token";

export type LogoutSyncStatus = "idle" | "syncing" | "failed";

const LOGOUT_TIMEOUT_MS = 5000;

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
    } else {
        removeUser();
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

    const [logoutSyncStatus, setLogoutSyncStatus] = useState<LogoutSyncStatus>("idle");
    const logoutAbortRef = useRef<AbortController | null>(null);

    const clearPendingLogout = useCallback(() => {
        const controller = logoutAbortRef.current;
        logoutAbortRef.current = null;
        controller?.abort();
        setLogoutSyncStatus("idle");
    }, []);

    const syncBackendLogout = useCallback(async () => {
        const previousController = logoutAbortRef.current;
        const controller = new AbortController();
        logoutAbortRef.current = controller;
        previousController?.abort();

        const timeoutId = window.setTimeout(() => {
            controller.abort(new DOMException("Logout request timed out", "TimeoutError"));
        }, LOGOUT_TIMEOUT_MS);

        setLogoutSyncStatus("syncing");

        try {
            const response = await fetch("/logout", {
                method: "POST",
                credentials: "include",
                signal: controller.signal,
            });

            if (!response.ok) {
                throw new Error(`Logout failed with status ${response.status}`);
            }

            if (logoutAbortRef.current === controller) {
                setLogoutSyncStatus("idle");
            }
        } catch (error: unknown) {
            if (logoutAbortRef.current === controller) {
                console.error("Backend logout request failed:", error);
                setLogoutSyncStatus("failed");
            }
        } finally {
            window.clearTimeout(timeoutId);
            if (logoutAbortRef.current === controller) {
                logoutAbortRef.current = null;
            }
        }
    }, []);

    const handleLogout = useCallback(() => {
        clearToken();
        removeUser();
        setIsLoggedIn(false);
        void syncBackendLogout();
    }, [syncBackendLogout]);

    const handleRetryLogout = useCallback(() => {
        void syncBackendLogout();
    }, [syncBackendLogout]);

    useEffect(() => {
        return () => {
            const controller = logoutAbortRef.current;
            logoutAbortRef.current = null;
            controller?.abort();
        };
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
        clearPendingLogout();
        setIsLoggedIn(true);
    };

    return (
        <>
            {logoutSyncStatus === "failed" && (
                <div role="alert">
                    <span>Could not complete sign-out on the server.</span>
                    <button type="button" onClick={handleRetryLogout}>
                        Retry
                    </button>
                </div>
            )}
            {isLoggedIn ? (
                <Dashboard onLogout={handleLogout} />
            ) : (
                <LoginPage onLoginSuccess={handleLoginSuccess} />
            )}
        </>
    );
}