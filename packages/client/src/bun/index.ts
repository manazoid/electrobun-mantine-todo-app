import { BrowserWindow, BrowserView, Utils } from "electrobun/bun";
import type { MyLocalRPCType } from "@app/shared";

// Define local RPC for communication between UI and the user's computer
const rpc = BrowserView.defineRPC<MyLocalRPCType>({
  handlers: {
    requests: {
      getSystemInfo: () => ({
        platform: process.platform,
        arch: process.arch,
      }),
      sendNotification: ({ title, body }) => {
        console.log(`[BUN] Sending native notification: "${title}" - "${body}"`);
        // Use native Electrobun Utils for notifications
        try {
          Utils.showNotification({
            title,
            body,
          });
          return { success: true };
        } catch (e) {
          console.error(`[BUN] Error showing notification:`, e);
          return { success: false, error: String(e) };
        }
      },
    },
    messages: {
      logToBun: ({ msg }) => console.log("UI says:", msg),
    },
  },
});

// Create the main application window
const mainWindow = new BrowserWindow({
	title: "Electrobun + Remote Backend",
	url: "views://mainview/index.html",
  rpc, // Attach local RPC
	frame: {
		width: 1000,
		height: 800,
		x: 200,
		y: 200,
	},
});

console.log("Electrobun app started (client only)!");
