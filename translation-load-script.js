const fs = require("fs");
const path = require("path");
const { google } = require("googleapis");

async function main() {
  try {
    const auth = new google.auth.GoogleAuth({
      keyFile: path.join(__dirname, "credentials.json"),
      scopes: ["https://www.googleapis.com/auth/spreadsheets"],
    });

    const client = await auth.getClient();

    const sheets = google.sheets({ version: "v4", auth: client });

    const range = "Web App Translations";
    const spreadsheetId = "1jlmF0evVoFW222nOEb-FjfhHggMu--ZjLOofZ7Dye7s";

    const res = await sheets.spreadsheets.values.get({ range, spreadsheetId });
    const rows = res.data.values;

    const [headerRow, ...bodyRows] = rows;
    const locales = headerRow.slice(1);

    locales.forEach((locale, localeIndex) => {
      const translation = {};

      bodyRows.forEach((row) => {
        const translationKey = row[0];
        translation[translationKey] = row[localeIndex + 1];
      });

      const directoryPath = path.join(__dirname, "public", "locales", locale);
      const data = JSON.stringify(translation, null, 2);
      fs.mkdirSync(directoryPath, { recursive: true });
      fs.writeFileSync(
        path.join(directoryPath, "translation.json"),
        data,
        "utf-8",
      );
    });
  } catch (error) {
    console.log({ error });
  }
}

main();
