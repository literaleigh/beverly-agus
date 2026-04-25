import Pusher from "@sockudo/client";
import { clientEnv } from "@/env/client";
import { createClientOnlyFn } from "@tanstack/react-start";

let pusher: Pusher | null = null;

export function getPusher() {
  if (!pusher) {
    pusher = new Pusher(clientEnv.VITE_SOCKUDO_APP_KEY, {
      wsHost: clientEnv.VITE_SOCKUDO_HOST,
      cluster: "mt1",
      forceTLS: true,
      enabledTransports: ["ws"],
      channelAuthorization: {
        endpoint: "/api/pusher/auth",
        transport: "ajax",
      },
    });
  }
  return pusher;
}

export const getClientPusher = createClientOnlyFn(() => getPusher());
