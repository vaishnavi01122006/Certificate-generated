const PDFDocument = require("pdfkit");
const fs = require("fs");

function generateCertificate(userName, courseName, outputPath) {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ layout: "landscape", size: "A4" });
    const stream = fs.createWriteStream(outputPath);

    doc.pipe(stream);

    doc.fontSize(40).text("Certificate of Completion", { align: "center" });
    doc.moveDown(2);
    doc.fontSize(28).text(`${userName}`, { align: "center" });
    doc.moveDown(1);
    doc.fontSize(20).text("has successfully completed the course", { align: "center" });
    doc.moveDown(1);
    doc.fontSize(24).fillColor("blue").text(`${courseName}`, { align: "center" });
    doc.moveDown(2);
    doc.fontSize(16).fillColor("gray").text(`Issued on: ${new Date().toDateString()}`, {
      align: "center",
    });

    doc.end();

    stream.on("finish", () => resolve(outputPath));
    stream.on("error", reject);
  });
}

module.exports = generateCertificate;