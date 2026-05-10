import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const app = express();
const PORT = 5173;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "index.html"));
});

app.get("/play", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "play.html"));
});

app.get("/callback", (req, res) => {
    return res.redirect("/play");
});

app.get("/generate", (req, res) => {
    res.sendFile(path.join(__dirname, "views", "generate.html"));
});

app.listen(PORT, () => {
    console.log(`Server running on http://127.0.0.1:${PORT}`);
});
