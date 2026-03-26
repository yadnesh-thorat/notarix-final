const fs = require("fs");
const pdfParse = require("pdf-parse");
const stringSimilarity = require("string-similarity");

// Using unified extractText

const extractText = require("./extractText");

async function getText(pathOrUrl) {
  const text = await extractText(pathOrUrl);
  return text.replace(/\s+/g, " ").toLowerCase();
}

module.exports = async function (p1, p2) {
  const t1 = await getText(p1);
  const t2 = await getText(p2);
  return Math.round(stringSimilarity.compareTwoStrings(t1, t2) * 100);
};
