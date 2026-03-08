import { RPCSchema } from "electrobun/bun";

export type MyLocalRPCType = {
  bun: RPCSchema<{
    requests: {
      getSystemInfo: { params: {}; response: { platform: string; arch: string } };
      sendNotification: { params: { title: string; body: string }; response: { success: boolean } };
    };
    messages: {
      logToBun: { msg: string };
    };
  }>;
  webview: RPCSchema<{
    requests: {};
    messages: {};
  }>;
};
