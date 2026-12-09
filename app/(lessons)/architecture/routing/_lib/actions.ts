"use server";

/**
 * Server Actions for the routing lab. A "use server" file may export only
 * async functions; each export becomes an endpoint the browser can call.
 *
 * armFailingPostAction takes no input, so there is nothing to validate. It
 * flips a switch in server memory, which restarting the server resets. The
 * switch is per process: every visitor shares it, and each serverless
 * instance has its own.
 */
import { armFailingPost } from "./posts";
import type { ArmResult } from "./arm-result";

// The button calls this from a click handler inside a transition, with no
// arguments. The browser sends a POST to the server, which runs this function
// and sends the return value back.
export async function armFailingPostAction(): Promise<ArmResult> {
  armFailingPost();
  return { message: "Armed. The next request this server gets for the post will throw, whoever sends it." };
}
