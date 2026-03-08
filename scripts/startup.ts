import { $ } from "bun";
import { spawnSync } from "child_process";

async function cleanup() {
  console.log("🧹 Cleaning up old processes...");
  try {
    // Kill any existing instances of the app and bun
    if (process.platform === "win32") {
      spawnSync("taskkill", ["/F", "/IM", "hello-world-dev.exe", "/T"], { stdio: "ignore" });
      // We don't want to kill the current bun process, so we skip general bun.exe kill
    }
  } catch (e) {
    // Ignore errors if processes don't exist
  }
}

async function start() {
  try {
    await cleanup();
    
    console.log("🚀 Starting the project setup with Bun...");

    // 1. Start Docker Compose
    console.log("\n📦 Starting Docker containers...");
    await $`docker-compose up -d`.cwd(".");
    
    // Wait for DB to be ready
    console.log("⏳ Waiting for PostgreSQL to be ready...");
    await new Promise(r => setTimeout(r, 5000));

    // 2. Seed database (which also runs migrations via our seed.ts)
    console.log("\n🌱 Seeding database...");
    await $`bun run seed`.cwd(".");

    // 3. Start development processes using the filter command
    console.log("\n📡 Starting client and server in dev mode...");
    
    // Use Bun.spawn to start the dev process that handles both apps
    const devProcess = Bun.spawn(["bun", "run", "dev"], {
      stdout: "inherit",
      stderr: "inherit",
      stdin: "inherit",
      env: { 
        ...process.env, 
        FORCE_COLOR: "1",
        // Trying to force a unique data directory for WebView2 to avoid 0x800700AA
        WEBVIEW2_USER_DATA_FOLDER: `${process.env.TEMP}\\electrobun-data-${Date.now()}`
      }
    });

    console.log("✅ Dev processes started. Check output below.");

    // Handle process exit
    const stopHandler = () => {
      console.log("\n🛑 Stopping processes...");
      devProcess.kill();
      process.exit();
    };

    process.on("SIGINT", stopHandler);
    process.on("SIGTERM", stopHandler);

    // Keep the main process alive
    await devProcess.exited;

  } catch (error) {
    console.error("❌ Startup failed:", error);
    process.exit(1);
  }
}

start();
