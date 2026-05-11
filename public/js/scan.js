import { playTrack } from "./api.js";

const html5QrCode = new Html5Qrcode("reader");

Html5Qrcode.getCameras().then((devices) => {
  const cameraId = devices[devices.length - 1].id;

  html5QrCode.start(
    cameraId,
    {
      fps: 10,
      qrbox: (viewfinderWidth, viewfinderHeight) => {
        const size = Math.min(viewfinderWidth, viewfinderHeight) * 0.7;
        return {
          width: size,
          height: size,
        };
      },
      videoConstraints: {
        facingMode: "environment",
        width: {
          min: 640,
          ideal: 1280,
        },
        height: {
          min: 480,
          ideal: 720,
        },
      },
    },
    async (decodedText) => {
      console.log("QR:", decodedText);

      if (decodedText.startsWith("https://open.spotify.com/track/")) {
        await html5QrCode.stop();
        try {
          await playTrack(decodedText);
          window.location.href = "/play";
        } catch (error) {
          alert(error);
          window.location.href = "/";
        }
        await html5QrCode.clear();
      }
    },
  );
});
