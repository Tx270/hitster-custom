import { playTrack } from "./api.js";

const html5QrCode = new Html5Qrcode("reader");

Html5Qrcode.getCameras().then((devices) => {
    const cameraId = devices[0].id;

    html5QrCode.start(
        cameraId,
        { fps: 10, qrbox: undefined },
        async (decodedText) => {
            console.log("QR:", decodedText);

            if (decodedText.startsWith("https://open.spotify.com/track/")) {
              try {
                playTrack(decodedText);
              } catch (error) {
                alert(error);
              }
              await html5QrCode.stop();
              await html5QrCode.clear();
            }
        }
    );
});
