import { useEffect, useState } from "react";
import * as React from "react";
import { login } from "../api/authApi";
import kefirLogo from "../assets/kefir_logo.png";
import { useViewport } from "../hooks/useViewport.ts";

const API_BASE_URL = import.meta.env.VITE_API_URL ?? "";

type LoginPageProps = {
    onLoginSuccess: () => void;
};

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
    const { isMobile } = useViewport();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [patternUrl, setPatternUrl] = useState<string>("");

    const logoAlpha = 0.35; // Adjust between 0 (transparent) and 1 (opaque)
    const grayColor = "#94a3b8"; // Gray tint applied to the logo

    useEffect(() => {
        let active = true;
        const img = new Image();
        img.src = kefirLogo;
        img.onload = () => {
            if (!active) return;

            const srcW = img.naturalWidth || img.width;
            const srcH = img.naturalHeight || img.height;
            const dpr = Math.min(window.devicePixelRatio || 1, 3);

            const tileW = 150;
            const tileH = 112;
            const logoW = 54;
            const logoH = (srcH / srcW) * logoW;

            // 1. Tint at full native resolution so no pixels are lost before scaling
            const tintedCanvas = document.createElement("canvas");
            tintedCanvas.width = srcW;
            tintedCanvas.height = srcH;
            const tintedCtx = tintedCanvas.getContext("2d");
            if (!tintedCtx) return;

            tintedCtx.drawImage(img, 0, 0, srcW, srcH);
            tintedCtx.globalCompositeOperation = "source-in";
            tintedCtx.fillStyle = grayColor;
            tintedCtx.fillRect(0, 0, srcW, srcH);

            // 2. Render tile at high DPI and wrap logos across all tile boundaries
            const canvas = document.createElement("canvas");
            canvas.width = Math.round(tileW * dpr);
            canvas.height = Math.round(tileH * dpr);

            const ctx = canvas.getContext("2d");
            if (!ctx) return;

            ctx.scale(dpr, dpr);
            ctx.imageSmoothingEnabled = true;
            ctx.imageSmoothingQuality = "high";
            ctx.clearRect(0, 0, tileW, tileH);
            ctx.globalAlpha = logoAlpha;

            const baseCenters: Array<[number, number]> = [
                [tileW * 0.25, tileH * 0.25],
                [tileW * 0.75, tileH * 0.75],
            ];
            const offsets = [-1, 0, 1];

            for (const [cx, cy] of baseCenters) {
                for (const ox of offsets) {
                    for (const oy of offsets) {
                        const x = cx + ox * tileW;
                        const y = cy + oy * tileH;

                        ctx.save();
                        ctx.translate(x, y);
                        ctx.rotate((-24 * Math.PI) / 180);
                        ctx.drawImage(tintedCanvas, -logoW / 2, -logoH / 2, logoW, logoH);
                        ctx.restore();
                    }
                }
            }

            setPatternUrl(canvas.toDataURL("image/png"));
        };

        return () => {
            active = false;
        };
    }, [logoAlpha, grayColor]);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (isSubmitting) return;

        setError("");
        setIsSubmitting(true);

        try {
            await login(username, password);
            onLoginSuccess();
        } catch {
            setError("Invalid username or password");
        } finally {
            setIsSubmitting(false);
        }
    }

    function handleOAuthLogin(provider: "github" | "google") {
        if (isSubmitting) return;
        window.location.href = `${API_BASE_URL}/oauth2/authorization/${provider}`;
    }

    return (
        <div
            style={{
                ...styles.pageContainer,
                ...(patternUrl
                    ? {
                        backgroundImage: `url(${patternUrl})`,
                        backgroundRepeat: "repeat",
                        backgroundSize: "150px 112px",
                    }
                    : {}),
            }}
        >
            <div style={{
                ...styles.loginCard,
                ...(isMobile ? styles.loginCardMobile : {})
            }}>

                <div style={styles.logoWrapper}>
                    <img
                        src={kefirLogo}
                        alt="Kefir Logo"
                        style={{
                            ...styles.logoImage,
                            ...(isMobile ? styles.logoImageMobile : {})
                        }}
                    />
                    <span style={styles.subtitle}>Core Banking System</span>
                </div>

                <form style={styles.form} onSubmit={handleSubmit}>
                    <div style={styles.inputGroup}>
                        <label htmlFor="username" style={styles.label}>Username</label>
                        <input
                            type="text"
                            id="username"
                            placeholder="Enter your username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            disabled={isSubmitting}
                            style={styles.input}
                            autoComplete="username"
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label htmlFor="password" style={styles.label}>Password</label>
                        <input
                            type="password"
                            id="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            disabled={isSubmitting}
                            style={styles.input}
                            autoComplete="current-password"
                        />
                    </div>

                    {error && (
                        <div style={styles.errorContainer}>
                            {error}
                        </div>
                    )}

                    <button
                        type="submit"
                        style={{
                            ...styles.loginBtn,
                            ...(isSubmitting ? styles.loginBtnDisabled : {})
                        }}
                        disabled={isSubmitting}
                    >
                        {isSubmitting ? "Signing in..." : "Sign in"}
                    </button>
                </form>

                <div style={styles.divider}>
                    <span style={styles.dividerLine} />
                    <span style={styles.dividerText}>or</span>
                    <span style={styles.dividerLine} />
                </div>

                <div style={styles.oauthGroup}>
                    <button
                        type="button"
                        onClick={() => handleOAuthLogin("github")}
                        disabled={isSubmitting}
                        style={styles.oauthBtn}
                    ><svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                    >
                        <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z"
                        />
                    </svg>
                        Continue with GitHub
                    </button>
                    <button
                        type="button"
                        onClick={() => handleOAuthLogin("google")}
                        disabled={isSubmitting}
                        style={styles.oauthBtn}
                    ><svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        aria-hidden="true"
                    >
                        <path
                            fill="#4285F4"
                            d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                        />
                        <path
                            fill="#34A853"
                            d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.1.74-2.51 1.18-4.22 1.18-3.24 0-5.99-2.19-6.97-5.13H1.01v3.14C3.05 21.23 7.24 24 12 24z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.03 14.04c-.25-.74-.39-1.54-.39-2.36 0-.82.14-1.62.39-2.36V6.18H1.01C.37 7.45 0 8.88 0 10.38s.37 2.93 1.01 4.2l4.02-3.14z"
                        />
                        <path
                            fill="#EA4335"
                            d="M12 4.75c1.79 0 3.4.62 4.67 1.82l3.5-3.5C18.07 1.19 15.3 0 12 0 7.24 0 3.05 2.77 1.01 6.82l4.02 3.14c.98-2.94 3.73-5.21 6.97-5.21z"
                        />
                    </svg>
                        Continue with Google
                    </button>
                </div>
            </div>
        </div>
    );
}

const styles: { [key: string]: React.CSSProperties } = {
    pageContainer: {
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '100vh',
        width: '100vw',
        backgroundColor: '#f8fafc',
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        boxSizing: 'border-box',
        zIndex: 9999,
        overflowY: 'auto',
        padding: '16px'
    },
    loginCard: {
        backgroundColor: '#ffffff',
        padding: '40px 36px',
        borderRadius: '12px',
        boxShadow: '0 4px 20px -2px rgba(15, 23, 42, 0.08), 0 2px 6px -1px rgba(15, 23, 42, 0.04)',
        width: '100%',
        maxWidth: '380px',
        boxSizing: 'border-box',
        border: '1px solid #e2e8f0'
    },
    loginCardMobile: {
        padding: '24px 20px',
        maxWidth: '100%'
    },
    logoImageMobile: {
        height: '65px'
    },
    logoWrapper: {
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        marginBottom: '28px'
    },
    logoImage: {
        height: '90px',
        width: 'auto',
        objectFit: 'contain',
        mixBlendMode: 'multiply',
        marginBottom: '8px'
    },
    subtitle: {
        margin: 0,
        color: '#64748b',
        fontSize: '12px',
        fontWeight: '600',
        textTransform: 'uppercase',
        letterSpacing: '0.08em'
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '18px'
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '6px'
    },
    label: {
        color: '#334155',
        fontWeight: '600',
        fontSize: '13px',
        textAlign: 'left'
    },
    input: {
        padding: '10px 12px',
        borderRadius: '6px',
        border: '1px solid #cbd5e1',
        fontSize: '14px',
        color: '#0f172a',
        outline: 'none',
        backgroundColor: '#ffffff',
        boxSizing: 'border-box',
        width: '100%',
        transition: 'border-color 0.15s ease, box-shadow 0.15s ease'
    },
    loginBtn: {
        backgroundColor: '#0f172a',
        color: '#ffffff',
        border: 'none',
        padding: '11px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '14px',
        marginTop: '6px',
        transition: 'background-color 0.15s ease'
    },
    loginBtnDisabled: {
        backgroundColor: '#94a3b8',
        cursor: 'not-allowed'
    },
    errorContainer: {
        backgroundColor: '#fef2f2',
        color: '#991b1b',
        padding: '8px 12px',
        borderRadius: '6px',
        fontSize: '13px',
        fontWeight: '500',
        textAlign: 'center',
        border: '1px solid #fecaca'
    },
    divider: {
        display: 'flex',
        alignItems: 'center',
        gap: '12px',
        margin: '20px 0'
    },
    dividerLine: {
        flex: 1,
        height: '1px',
        backgroundColor: '#e2e8f0'
    },
    dividerText: {
        color: '#64748b',
        fontSize: '12px',
        fontWeight: '500',
        textTransform: 'uppercase'
    },
    oauthGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
    },
    oauthBtn: {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '10px',
        backgroundColor: '#ffffff',
        color: '#0f172a',
        border: '1px solid #cbd5e1',
        padding: '10px 12px',
        borderRadius: '6px',
        cursor: 'pointer',
        fontWeight: '600',
        fontSize: '14px',
        width: '100%',
        boxSizing: 'border-box'
    }
};