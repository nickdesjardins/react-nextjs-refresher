import { Boundary } from "@/components/lesson/boundary";
import { OptimisticThread } from "../_demos/optimistic-thread";
import { getMessages } from "../_lib/store";

/**
 * Server Component for /actions#use-optimistic. It reads the saved messages
 * (a cached read tagged "actions:messages") and hands them to the client
 * thread. After sendMessage calls updateTag, this component renders again in
 * the action's response, and the client receives the new `messages` prop.
 */
export async function MessageThread() {
  const messages = await getMessages();
  return (
    <Boundary kind="client" label="<OptimisticThread> (client)">
      <OptimisticThread messages={messages} />
    </Boundary>
  );
}
