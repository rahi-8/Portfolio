import { config } from "dotenv";
import path from "node:path";

// Load .env before importing database modules
config({
  path: path.resolve(process.cwd(), ".env"),
});

async function main() {
  let mongoose: typeof import("mongoose") | null = null;

  try {
    // ── 1. Read & validate env vars ─────────────────────────────────
    const mongoUri = process.env.MONGODB_URI?.trim();
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD?.trim();
    const resetExisting = process.argv.includes("--reset");

    if (!mongoUri) {
      throw new Error(
        "MONGODB_URI is missing in .env — add your MongoDB Atlas connection string."
      );
    }

    if (!email) {
      throw new Error("ADMIN_EMAIL is missing in .env");
    }

    if (!password) {
      throw new Error("ADMIN_PASSWORD is missing in .env");
    }

    if (password.length < 8) {
      throw new Error(
        `ADMIN_PASSWORD is too short (${password.length} chars). Minimum 8 required. ` +
        `Use a longer password in .env, e.g. "ChangeMe123!Strong"`
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      throw new Error(`ADMIN_EMAIL "${email}" is not a valid email address.`);
    }

    console.log("═══════════════════════════════════════════");
    console.log("  Portfolio CMS — Admin Seed");
    console.log("═══════════════════════════════════════════");
    console.log(`  Email : ${email}`);
    console.log(`  Pass  : ${"*".repeat(password.length)} (${password.length} chars)`);
    console.log(`  Mode  : ${resetExisting ? "RESET existing password" : "CREATE if new"}`);
    console.log("═══════════════════════════════════════════\n");

    // ── 2. Import DB modules AFTER .env loaded ──────────────────────
    const { dbConnect } = await import("../lib/db");
    const { Admin } = await import("../models");
    const bcrypt = (await import("bcryptjs")).default;

    // ── 3. Connect to MongoDB ───────────────────────────────────────
    console.log("▶ Connecting to MongoDB...");
    await dbConnect();
    console.log("✅ MongoDB connected.\n");

    // ── 4. Check if admin exists ────────────────────────────────────
    const existingAdmin = await Admin.findOne({ email });

    if (existingAdmin) {
      if (!resetExisting) {
        console.log("⚠  Admin already exists for this email.");
        console.log("   → Run again with --reset to update the password:");
        console.log("     npx tsx scripts/seed-admin.ts --reset");
        return;
      }

      existingAdmin.passwordHash = await bcrypt.hash(password, 12);
      await existingAdmin.save();
      console.log("✅ Admin password reset successfully.");
      console.log(`   Email: ${email}`);
      return;
    }

    // ── 5. Create new admin ─────────────────────────────────────────
    const passwordHash = await bcrypt.hash(password, 12);

    await Admin.create({ email, passwordHash });

    console.log("✅ Admin created successfully!");
    console.log(`   Email   : ${email}`);
    console.log(`   Password: (from .env ADMIN_PASSWORD — ${password.length} chars)`);
    console.log("\n   → Login at: http://localhost:3000/admin/login\n");
  } catch (error) {
    console.error("\n❌ Admin seed failed:");
    console.error(
      "   " + (error instanceof Error ? error.message : "Unknown error")
    );
    console.error("\n   Troubleshooting:");
    console.error("   • Check .env has MONGODB_URI, ADMIN_EMAIL, ADMIN_PASSWORD");
    console.error("   • Password must be 8+ characters");
    console.error("   • MongoDB Atlas → Network Access → 0.0.0.0/0");
    console.error("   • Try: npx tsx scripts/seed-admin.ts --reset\n");
    process.exitCode = 1;
  } finally {
    try {
      mongoose = await import("mongoose");
      if (mongoose.default.connection.readyState !== 0) {
        await mongoose.default.disconnect();
        console.log("▶ MongoDB connection closed.");
      }
    } catch {
      // ignore cleanup errors
    }
  }
}

main();