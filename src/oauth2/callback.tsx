import { useEffect } from "react";

type OAuth2CallbackProps = {
    onLoginSuccess: () => void;
};

export default function OAuth2Callback({ onLoginSuccess }: OAuth2CallbackProps) {
    useEffect(() => {
        const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const token = hashParams.get("token");

        if (!token) {
            return;
        }

        // Replace "access_token" with whatever key your authApi / API client uses
        localStorage.setItem("access_token", token);
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        onLoginSuccess();
    }, [onLoginSuccess]);

    return <div>Completing sign in...</div>;
}