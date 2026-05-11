import { PDFDocument } from "pdf-lib";
import * as fontkit from "fontkit";
import QRCode from "qrcode";
import fs from "fs";

const mm = (v) => v * 2.834645669;

const ITEMS_PER_PAGE = 16;

async function generateQrBuffer(text) {
    return await QRCode.toBuffer(text, {
        type: "png",
        width: 200,
        margin: 1,
    });
}

function getCard(index) {
    const cardWidth = mm(52.5);
    const cardHeight = mm(74.25);

    const col = index % 4;
    const row = Math.floor(index / 4);

    const x = col * cardWidth;
    const y = mm(297) - (row + 1) * cardHeight;

    return { x, y, width: cardWidth, height: cardHeight };
}

export default async function generatePdf(songs) {
    const templateBytes = fs.readFileSync("template.pdf");

    const templatePdf = await PDFDocument.load(templateBytes);
    const outputPdf = await PDFDocument.create();

    outputPdf.registerFontkit(fontkit);

    const fontRegular = await outputPdf.embedFont(
        fs.readFileSync("./fonts/Ubuntu-Regular.ttf")
    );
    const fontBold = await outputPdf.embedFont(
        fs.readFileSync("./fonts/Ubuntu-Bold.ttf")
    );
    const fontItalic = await outputPdf.embedFont(
        fs.readFileSync("./fonts/Ubuntu-Italic.ttf")
    );

    const pagesCount = Math.ceil(songs.length / 16);

    for (let pageIndex = 0; pageIndex < pagesCount; pageIndex++) {
        const [textTemplate] = await outputPdf.copyPages(templatePdf, [0]);
        const [qrTemplate] = await outputPdf.copyPages(templatePdf, [1]);

        const textPage = outputPdf.addPage(textTemplate);
        const qrPage = outputPdf.addPage(qrTemplate);

        const start = pageIndex * 16;
        const pageSongs = songs.slice(start, start + 16);

        // ================= TEXT =================

        pageSongs.forEach((song, i) => {
            const card = getCard(i);

            const year = String(
                new Date(song.album.release_date).getFullYear()
            );

            let fontSize = 27;
            let textWidth = fontBold.widthOfTextAtSize(year, fontSize);

            textPage.drawText(year, {
                x: card.x + card.width / 2 - textWidth / 2,
                y: card.y + card.height / 2,
                size: fontSize,
                font: fontBold,
            });
        });

        pageSongs.forEach((song, i) => {
            const card = getCard(i);

            let fontSize = 11;
            let textWidth = fontItalic.widthOfTextAtSize(song.name, fontSize);

            while (textWidth > card.width - 30) {
                fontSize -= 1;
                textWidth = fontItalic.widthOfTextAtSize(song.name, fontSize);
            }

            textPage.drawText(song.name, {
                x: card.x + card.width / 2 - textWidth / 2,
                y: card.y + 40,
                size: fontSize,
                font: fontItalic,
            });
        });

        pageSongs.forEach((song, i) => {
            const card = getCard(i);

            let fontSize = 13;
            let textWidth = fontItalic.widthOfTextAtSize(song.artists[0].name, fontSize);

            while (textWidth > card.width - 30) {
                fontSize -= 1;
                textWidth = fontItalic.widthOfTextAtSize(song.artists[0].name, fontSize);
            }

            textPage.drawText(song.artists[0].name, {
                x: card.x + card.width / 2 - textWidth / 2,
                y: card.y + card.height - 40,
                size: fontSize,
                font: fontBold,
            });
        });

        // ================= QR =================

        for (let i = 0; i < pageSongs.length; i++) {
            const song = pageSongs[i];
            const card = getCard(i);

            const buffer = await generateQrBuffer(song.external_urls.spotify);
            const img = await outputPdf.embedPng(buffer);

            qrPage.drawImage(img, {
                x: card.x + card.width / 2 - 40,
                y: card.y + card.height / 2 - 40,
                width: 80,
                height: 80,
            });
        }
    }

    return await outputPdf.save();
}
