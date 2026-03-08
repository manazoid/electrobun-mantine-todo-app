import "reflect-metadata";
import AppDataSource from "../pgconfig";
import { Todo } from "./entities/Todo";
import { v7 as uuidv7 } from "uuid";

async function seed() {
  try {
    if (!AppDataSource.isInitialized) {
      await AppDataSource.initialize();
    }
    
    // Run migrations before seeding
    console.log("🛠️ Running migrations...");
    await AppDataSource.runMigrations();
    
    console.log("🌱 Seeding database...");

    const todoRepo = AppDataSource.getRepository(Todo);
    
    // Check if we already have data
    const count = await todoRepo.count();
    if (count > 0) {
      console.log("⏩ Database already seeded, skipping...");
      return;
    }

    const todos = [
      { content: "Learn Electrobun 🐰", completed: true },
      { content: "Setup Bun Workspaces 📦", completed: true },
      { content: "Build a cool desktop app 🚀", completed: false },
      { content: "Write migrations with TypeORM 🛠️", completed: false },
    ];

    await todoRepo.save(todos);
    console.log("✅ Seeding completed!");
  } catch (error) {
    console.error("❌ Seeding failed:", error);
  } finally {
    if (AppDataSource.isInitialized) {
      await AppDataSource.destroy();
    }
  }
}

seed();
