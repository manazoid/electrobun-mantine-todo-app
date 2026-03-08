import "reflect-metadata";
import { Elysia } from 'elysia';
import { trpc } from '@elysiajs/trpc';
import { cors } from '@elysiajs/cors';
import { initTRPC } from '@trpc/server';
import { z } from 'zod';
import AppDataSource from '../pgconfig';
import { Todo } from './entities/Todo';

const t = initTRPC.create();

// 3. Define Router using Context
const appRouter = t.router({
  greet: t.procedure
    .input(z.object({ name: z.string() }))
    .query(({ input }) => {
      return {
        message: `Hello, ${input.name}!`,
      };
    }),
  
  getTodos: t.procedure.query(async () => {
    const todoRepo = AppDataSource.getRepository(Todo);
    const todos = await todoRepo.find({ order: { id: 'DESC' } });
    console.log(`[SERVER] Found ${todos.length} todos in DB`);
    return todos;
  }),

  addTodo: t.procedure
    .input(z.object({ content: z.string() }))
    .mutation(async ({ input }) => {
      const todoRepo = AppDataSource.getRepository(Todo);
      const todo = todoRepo.create({
        content: input.content,
        completed: false,
      });
      await todoRepo.save(todo);
      return todo;
    }),

  toggleTodo: t.procedure
    .input(z.object({ id: z.string(), completed: z.boolean() }))
    .mutation(async ({ input }) => {
      const todoRepo = AppDataSource.getRepository(Todo);
      const todo = await todoRepo.findOneBy({ id: input.id });
      if (!todo) throw new Error("Todo not found");
      todo.completed = input.completed;
      await todoRepo.save(todo);
      return todo;
    }),

  deleteTodo: t.procedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      const todoRepo = AppDataSource.getRepository(Todo);
      await todoRepo.delete({ id: input.id });
      return { id: input.id };
    }),
});

export type AppRouter = typeof appRouter;

// 4. Start Server
AppDataSource.initialize()
  .then(async () => {
    console.log("✅ Database initialized with TypeORM");
    
    await AppDataSource.runMigrations();
    
    const app = new Elysia()
      .use(cors())
      .use(
        trpc(appRouter, {
          endpoint: '/trpc'
        })
      )
      .listen(3333);

    console.log(`🚀 Elysia Server running at ${app.server?.hostname}:${app.server?.port}`);
  })
  .catch((err) => {
    console.error("❌ Database initialization failed", err);
  });
