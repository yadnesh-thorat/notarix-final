const { PDFDocument, rgb } = require("pdf-lib");
const fs = require("fs");

module.exports = async function (input, output, text) {
  const pdfDoc = await PDFDocument.load(fs.readFileSync(input));
  const pages = pdfDoc.getPages();

  pages.forEach(p => {
    const { width, height } = p.getSize();
    p.drawText(text, { x: 50, y: height/2, size: 30, color: rgb(1,0,0), opacity: 0.4 });
  });

  fs.writeFileSync(output, await pdfDoc.save());
};
