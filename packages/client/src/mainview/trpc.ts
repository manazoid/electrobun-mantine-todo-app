import { createTRPCReact } from '@trpc/react-query';
import type { AppRouter } from '@app/shared';

export const trpc = createTRPCReact<AppRouter>();
