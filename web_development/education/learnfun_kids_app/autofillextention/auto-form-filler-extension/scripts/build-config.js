const fs = require("fs");
const path = require("path");

const rootDir = path.resolve(__dirname, "..");
const envPath = path.join(rootDir, ".env");
const configPath = path.join(rootDir, "config.js");

function parseEnv(contents) {
  return contents.split(/\r?\n/).reduce((values, line) => {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) return values;

    const separatorIndex = trimmed.indexOf("=");
    if (separatorIndex === -1) return values;

    const key = trimmed.slice(0, separatorIndex).trim();
    let value = trimmed.slice(separatorIndex + 1).trim();

    if (
      (value.startsWith('"') && value.endsWith('"')) ||
      (value.startsWith("'") && value.endsWith("'"))
    ) {
      value = value.slice(1, -1);
    }

    values[key] = value;
    return values;
  }, {});
}

if (!fs.existsSync(envPath)) {
  throw new Error(".env file nahi mili. .env.example copy karke GEMINI_API_KEY add karo.");
}

const env = parseEnv(fs.readFileSync(envPath, "utf8"));
const geminiApiKey = env.GEMINI_API_KEY || "";

const output = `window.AUTO_FORM_FILLER_CONFIG = {
  GEMINI_API_KEY: ${JSON.stringify(geminiApiKey)}
};
`;

fs.writeFileSync(configPath, output);

if (!geminiApiKey) {
  console.warn("config.js generated, but GEMINI_API_KEY empty hai.");
} else {
  console.log("config.js generated from .env.");
}
