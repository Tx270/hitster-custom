import { pausePlayback, resumePlayback } from "./api.js";

const scene = document.getElementById("scene");
const btn = document.getElementById("btn");

let loading = false;

scene.classList.toggle('playing')
btn.addEventListener("click", playback);

async function playback() {
    if (loading) {
        return;
    }

    loading = true;

    const playing = scene.classList.toggle("playing");

    btn.setAttribute("aria-label", playing ? "Pause" : "Play");

    try {
        if (playing) {
            await resumePlayback();
        } else {
            await pausePlayback();
        }
    } catch (err) {
        alert(err);

        scene.classList.toggle("playing");

        btn.setAttribute(
            "aria-label",
            playing ? "Play" : "Pause"
        );
    } finally {
        loading = false;
    }
}

window.addEventListener("pagehide", async () => {
    try {
        await pausePlayback();
    } catch (err) {
        console.error(err);
    }
});
