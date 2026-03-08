import { Electroview } from "electrobun/view";
import type { MyLocalRPCType } from "@app/shared";

export const localRpc = Electroview.defineRPC<MyLocalRPCType>({
  handlers: {
    requests: {},
    messages: {},
  },
});

export const electroview = new Electroview({ rpc: localRpc });
