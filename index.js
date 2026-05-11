import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import generatePdf from "./src/generate.js";

const app = express();
const PORT = 5173;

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


app.listen(PORT, () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
});
