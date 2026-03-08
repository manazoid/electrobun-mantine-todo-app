import { initTRPC } from '@trpc/server';
import { z } from 'zod';

const t = initTRPC.create();

export const router = t.router;
export const publicProcedure = t.procedure;

export const appRouter = router({
  greet: publicProcedure
    .input(z.object({ name: z.string() }))
    .query(({ input }) => {
      return {
        message: `Hello, ${input.name}!`,
      };
    }),
  
  getTodos: publicProcedure.query(async () => {
    // This will be implemented in the server context
    return [] as { id: string; content: string; completed: boolean }[];
  }),

  addTodo: publicProcedure
    .input(z.object({ content: z.string() }))
    .mutation(async ({ input }) => {
      return { id: '', content: input.content, completed: false };
    }),

  toggleTodo: publicProcedure
    .input(z.object({ id: z.string(), completed: z.boolean() }))
    .mutation(async ({ input }) => {
      return { id: input.id, completed: input.completed };
    }),

  deleteTodo: publicProcedure
    .input(z.object({ id: z.string() }))
    .mutation(async ({ input }) => {
      return { id: input.id };
    }),
});

export type AppRouter = typeof appRouter;
