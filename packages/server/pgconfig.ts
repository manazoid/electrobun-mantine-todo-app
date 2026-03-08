import "reflect-metadata";
import { DataSource } from "typeorm";
import { Todo } from "./src/entities/Todo.ts";
import * as migrations from "./src/migrations/index.ts";

export default new DataSource({
  type: "postgres",
  host: process.env["DB_HOST"] || "localhost",
  port: parseInt(process.env["DB_PORT"] || "5432"),
  username: process.env["DB_USERNAME"] || process.env["DB_USER"] || "user",
  password: process.env["DB_PASSWORD"] || "password",
  database: process.env["DB_DATABASE"] || process.env["DB_NAME"] || "todo_db",
  synchronize: false,
  logging: false,
  entities: [Todo],
  migrations: Object.values(migrations),
  subscribers: [],
});
