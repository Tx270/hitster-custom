const clientId = "aab5dd68307848fb83bf392d5937e0d6";
const redirectUri = "http://127.0.0.1:5173/callback";

let accessToken = localStorage.getItem("access_token");

const params = new URLSearchParams(window.location.search);
const code = params.get("code");

export async function initAuth() {
    if (accessToken) {
        return;
    }

    if (!code) {
        redirectToAuthCodeFlow(clientId);
        return;
    }

    accessToken = await getAccessToken(clientId, code);

    localStorage.setItem("access_token", accessToken);

    window.history.replaceState({}, document.title, "/");
}

export function getAccessTokenSafe() {
    return accessToken;
}

/* ================= AUTH ================= */

export async function redirectToAuthCodeFlow(clientId) {
    const verifier = generateCodeVerifier(128);
    const challenge = await generateCodeChallenge(verifier);

    localStorage.setItem("verifier", verifier);

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("response_type", "code");
    params.append("redirect_uri", redirectUri);
    params.append(
      "scope",
      "user-read-private user-read-email user-modify-playback-state playlist-read-private playlist-read-collaborative"
    );
    params.append("code_challenge_method", "S256");
    params.append("code_challenge", challenge);

    document.location = `https://accounts.spotify.com/authorize?${params.toString()}`;
}

export async function getAccessToken(clientId, code) {
    const verifier = localStorage.getItem("verifier");

    const params = new URLSearchParams();
    params.append("client_id", clientId);
    params.append("grant_type", "authorization_code");
    params.append("code", code);
    params.append("redirect_uri", redirectUri);
    params.append("code_verifier", verifier);

    const result = await fetch("https://accounts.spotify.com/api/token", {
        method: "POST",
        headers: {
            "Content-Type": "application/x-www-form-urlencoded",
        },
        body: params,
    });

    const data = await result.json();

    if (!result.ok) {
        throw new Error(data.error_description || "Token error");
    }

    return data.access_token;
}

/* ================= HELPERS ================= */

function generateCodeVerifier(length) {
    const possible =
        "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-._~";

    let text = "";

    for (let i = 0; i < length; i++) {
        text += possible.charAt(
            Math.floor(Math.random() * possible.length)
        );
    }

    return text;
}

async function generateCodeChallenge(verifier) {
    const data = new TextEncoder().encode(verifier);

    const digest = await crypto.subtle.digest("SHA-256", data);

    return base64encode(digest);
}

function base64encode(input) {
    return btoa(String.fromCharCode(...new Uint8Array(input)))
        .replace(/=/g, "")
        .replace(/\+/g, "-")
        .replace(/\//g, "_");
}
