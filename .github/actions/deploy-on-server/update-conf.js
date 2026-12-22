const fs = require("fs");
const path = require("path");
const { reqEnv } = require("../_shared/utils");

const escapeRegex = (value) => value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

function keysOf(repo, content) {
  if (repo === "srv-dev") return ["srv-dev"];
  if (repo === "avenirs-portfolio-common") {
    return [...content.matchAll(/^[ \t]*(services\/avenirs-portfolio\/[^\s=]+\/libs\/avenirs-portfolio-common)[ \t]*=/gm)].map((match) => match[1]);
  }
  return [`services/avenirs-portfolio/${repo}`];
}

// Docker image of each repository (srv-dev pulls the images published on GHCR): variable
// holding its tag in the image tags file. avenirs-cofolio-client publishes two images.
const IMAGE_TAG_VARS = {
  "avenirs-portfolio-api": ["AVENIRS_PORTFOLIO_API_IMAGE_TAG"],
  "avenirs-portfolio-back-office": ["AVENIRS_PORTFOLIO_BACK_OFFICE_IMAGE_TAG"],
  "avenirs-portfolio-platform": ["AVENIRS_PORTFOLIO_PLATFORM_IMAGE_TAG"],
  "avenirs-portfolio-interoperability": ["AVENIRS_PORTFOLIO_INTEROPERABILITY_IMAGE_TAG"],
  "avenirs-portfolio-statistics": ["AVENIRS_PORTFOLIO_STATISTICS_IMAGE_TAG"],
  "avenirs-portfolio-security": ["AVENIRS_PORTFOLIO_SECURITY_IMAGE_TAG"],
  "avenirs-cofolio-client": ["AVENIRS_COFOLIO_CLIENT_IMAGE_TAG", "AVENIRS_COFOLIO_BACKOFFICE_CLIENT_IMAGE_TAG"],
  "avenirs-cas": ["AVENIRS_CAS_IMAGE_TAG"],
  "avenirs-gateway": ["AVENIRS_GATEWAY_IMAGE_TAG"],
};

// Sets KEY=tag in a dotenv file (with or without "export"), appended when absent.
function setImageTags(filePath, pairs) {
  let content = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : "";
  for (const pair of pairs) {
    const [repo, tag] = pair.split("=").map((part) => part.trim());
    for (const key of IMAGE_TAG_VARS[repo] || []) {
      const line = new RegExp(`^([ \\t]*(?:export[ \\t]+)?)${key}[ \\t]*=[^\\r\\n]*`, "m");
      if (line.test(content)) {
        content = content.replace(line, (_, prefix) => `${prefix}${key}=${tag}`);
      } else {
        content += `${content === "" || content.endsWith("\n") ? "" : "\n"}${key}=${tag}\n`;
      }
      console.log(`🐳 ${key}=${tag}`);
    }
  }
  fs.writeFileSync(filePath, content);
}

try {
  const confPath = path.resolve(reqEnv("SRV_BASE_PATH"), process.env.CONF_DIR || "", reqEnv("CONF_FILE"));
  const pairs = reqEnv("RESOLVED_PAIRS").split(/\r?\n/).filter(Boolean);

  console.log(`🎯 Conf file: ${confPath}`);
  if (!fs.existsSync(confPath)) throw new Error("Conf file not found (check CONF_PATH / CONF_FILE / SRV_BASE_PATH)");

  let content = fs.readFileSync(confPath, "utf8");
  const missing = [];
  // With an image tags file, a repository deployed as an image does not need a line in the
  // conf file anymore (srv-dev pulls its image), and avenirs-portfolio-common is built into
  // the images: their conf lines are updated when present, never required.
  const imageMode = Boolean(process.env.IMAGE_TAGS_FILE);
  const optional = (repo) => imageMode && (repo in IMAGE_TAG_VARS || repo === "avenirs-portfolio-common");

  for (const pair of pairs) {
    const [repo, tag] = pair.split("=").map((part) => part.trim());
    const keys = repo && tag ? keysOf(repo, content) : [];
    if (keys.length === 0 && !optional(repo)) missing.push(repo || pair);

    for (const key of keys) {
      const line = new RegExp(`^([ \\t]*)${escapeRegex(key)}[ \\t]*=[^\\r\\n]*`, "m");
      if (!line.test(content)) {
        if (optional(repo)) {
          console.log(`ℹ️ ${key}: no line in the conf file, image tag only`);
          continue;
        }
        missing.push(key);
        continue;
      }
      content = content.replace(line, (_, indent) => `${indent}${key} = ${tag}`);
      console.log(`✅ ${key} = ${tag}`);
    }
  }

  if (missing.length > 0) throw new Error(`Key(s) not found in conf, nothing written: ${missing.join(", ")}`);

  fs.writeFileSync(confPath, content);

  // Image tags: written once the conf file is valid, when the server pulls images.
  if (process.env.IMAGE_TAGS_FILE) {
    const imageTagsPath = path.resolve(reqEnv("SRV_BASE_PATH"), process.env.IMAGE_TAGS_FILE);
    console.log(`🎯 Image tags file: ${imageTagsPath}`);
    setImageTags(imageTagsPath, pairs);
  }
} catch (error) {
  console.error(`::error::${error.message}`);
  process.exit(1);
}
