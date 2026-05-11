import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import generatePdf from "./src/generate.js";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/scan", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "scan.html"));
});

app.get("/play", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "play.html"));
});

app.get("/callback", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "callback.html"));
});

app.get("/generate", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "generate.html"));
});

app.post("/generate", express.json({ limit: "10mb" }), async (req, res) => {
    const tracks = req.body;
    const pdfBytes = await generatePdf(tracks);
    res.setHeader("Content-Type", "application/pdf");
    res.send(Buffer.from(pdfBytes));
});

app.get("/config.js", (req, res) => {
    res.type("application/javascript");

    res.send(`
window.APP_CONFIG = {
    SPOTIFY_REDIRECT_URI: "${process.env.SPOTIFY_REDIRECT_URI}",
    SPOTIFY_CLIENT_ID: "${process.env.SPOTIFY_CLIENT_ID}"
};`);
});


app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
