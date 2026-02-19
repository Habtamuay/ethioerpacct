console.log("=== Prisma Diagnostic Test ===");

// Check if Prisma is installed
try {
  require("@prisma/client");
  console.log(" @prisma/client package found");
} catch (e) {
  console.log(" @prisma/client not found:", e.message);
}

// Check Prisma CLI version
const { execSync } = require("child_process");
try {
  const version = execSync("npx prisma --version").toString();
  console.log(" Prisma CLI:", version.trim());
} catch (e) {
  console.log(" Prisma CLI error:", e.message);
}

// Check Node version
console.log(" Node version:", process.version);
