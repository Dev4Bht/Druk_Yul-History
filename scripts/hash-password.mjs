#!/usr/bin/env node
// Usage: node scripts/hash-password.mjs 'your passphrase'   -> prints the hash for DRUK_ADMIN_USERS
import crypto from "node:crypto";
const pw = process.argv[2]; if (!pw || pw.length < 12) { console.error("Provide a passphrase of at least 12 characters"); process.exit(1); }
const salt = crypto.randomBytes(16).toString("hex");
console.log(`scrypt:${salt}:${crypto.scryptSync(pw, salt, 32).toString("hex")}`);
