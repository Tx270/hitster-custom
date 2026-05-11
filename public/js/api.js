import { getAccessTokenSafe } from "./auth.js";

/* ================= PUBLIC API ================= */

export async function getProfile() {
    const accessToken = ensureToken();

    const res = await fetch("https://api.spotify.com/v1/me", {
        headers: {
            Authorization: `Bearer ${accessToken}`,
        },
    });

    return await res.json();
}

export async function playTrack(trackUrl) {
    const accessToken = ensureToken();

    const trackId = extractTrackId(trackUrl);

    if (!trackId) {
        throw new Error("Invalid Spotify track URL");
    }

    const res = await fetch(
        "https://api.spotify.com/v1/me/player/play",
        {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                uris: [`spotify:track:${trackId}`],
            }),
        }
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Playback failed");
    }
}

export async function getPlaylistTracks(playlistUrl) {
    const accessToken = ensureToken();

    const playlistId = extractPlaylistId(playlistUrl);

    if (!playlistId) {
        throw new Error("Invalid Spotify playlist URL");
    }

    const tracks = [];
    let nextUrl = `https://api.spotify.com/v1/playlists/${playlistId}/tracks?limit=100`;

    while (nextUrl) {
        const res = await fetch(nextUrl, {
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.error?.message || "Failed to fetch playlist tracks");
        }

        const data = await res.json();

        for (const item of data.items) {
            if (item.track) {
                tracks.push(item.track);
            }
        }

        nextUrl = data.next;
    }

    return tracks;
}

export async function pausePlayback() {
    const accessToken = ensureToken();

    const res = await fetch(
        "https://api.spotify.com/v1/me/player/pause",
        {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Pause failed");
    }
}

export async function resumePlayback() {
    const accessToken = ensureToken();

    var res = await fetch(
        "https://api.spotify.com/v1/me/player/play",
        {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${accessToken}`,
            },
        }
    );

    if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Resume failed");
    }
}

/* ================= HELPERS ================= */

function ensureToken() {
    const accessToken = getAccessTokenSafe();

    if (!accessToken) {
        throw new Error("No access token available");
    }

    return accessToken;
}

function extractPlaylistId(playlistUrl) {
    try {
        const url = new URL(playlistUrl);

        if (
            url.hostname !== "open.spotify.com" ||
            !url.pathname.startsWith("/playlist/")
        ) {
            return null;
        }

        return url.pathname.split("/")[2];
    } catch {
        return null;
    }
}

function extractTrackId(trackUrl) {
    try {
        const url = new URL(trackUrl);

        if (
            url.hostname !== "open.spotify.com" ||
            !url.pathname.startsWith("/track/")
        ) {
            return null;
        }

        return url.pathname.split("/")[2];
    } catch {
        return null;
    }
}
