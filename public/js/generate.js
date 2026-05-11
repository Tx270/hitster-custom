import { getPlaylistTracks } from "./api.js";

document.getElementById("form-submit").addEventListener("click", generate);

async function generate() {
const playlist = document.getElementById("playlist-name").value;
const tracks = await getPlaylistTracks(playlist)

const res = await fetch("/generate", {
    method: "POST",
    headers: {
        "Content-Type": "application/json",
    },
    body: JSON.stringify(tracks),
});

if (!res.ok) {
    throw new Error("Failed to generate PDF");
}

const blob = await res.blob();

const url = URL.createObjectURL(blob);

window.location.href = url;
}
