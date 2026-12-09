"use client";

import { startTransition, useId, useOptimistic, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { cx } from "@/lib/cx";
import { sendMessage } from "../_lib/actions";
import { cleanText } from "../_lib/clean-text";
import { MESSAGE_LIMITS, addPendingMessage, validateMessageText, type Message, type ThreadMessage } from "../_lib/message-types";

/**
 * Live demo for /actions#use-optimistic. A Client Component that receives the
 * saved messages from a Server Component (<MessageThread>).
 *
 * useOptimistic(messages, addPendingMessage):
 * - while no Action is pending, `thread` is exactly `messages`
 * - inside the form action, addOptimistic() layers a "sending" message on top
 * - when the action ends, the layer is dropped and `thread` is the server's
 *   list again: with the saved message after updateTag, without it after a failure
 */
export function OptimisticThread({ messages }: { messages: Message[] }) {
  const [thread, addOptimistic] = useOptimistic<ThreadMessage[], ThreadMessage>(messages, addPendingMessage);
  const [error, setError] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const textId = useId();
  const sending = thread.some((message) => message.sending);

  async function sendAction(formData: FormData) {
    const raw = formData.get("text");
    // The same cleaning the server applies, so the optimistic copy matches the saved one.
    const text = typeof raw === "string" ? cleanText(raw) : "";
    const problem = validateMessageText(text);
    if (problem) {
      setError(problem);
      return;
    }
    const failOnPurpose = formData.get("fail") === "on";

    // Created here, in the action, never during render. The server stores the
    // same id, so the saved message keeps the optimistic one's key.
    const id = crypto.randomUUID();
    // Clear the box now. React would also reset the form, but only when the action ends.
    formRef.current?.reset();
    // The same neutral author the server saves, so the label doesn't change when the saved copy replaces this one.
    addOptimistic({ id, author: "Visitor", text, sending: true });

    const result = await sendMessage({ id, text, failOnPurpose });
    // A state update after an await is outside the action's transition: wrap it again.
    startTransition(() => setError(result.ok ? null : result.error));
  }

  return (
    // grid-cols-1 (minmax(0, 1fr)) keeps a long unbroken message from widening the page.
    <div className="grid grid-cols-1 gap-4">
      <ol role="log" aria-label="Message thread" className="grid grid-cols-1 gap-2">
        {thread.map((message) => (
          <li
            key={message.id}
            className={cx(
              "rounded-lg border px-3 py-2",
              message.sending ? "border-dashed border-rule-strong bg-sunken" : "border-rule bg-paper",
            )}
          >
            <p className="flex flex-wrap items-center gap-2 text-sm">
              <span className="font-bold text-ink">{message.author}</span>
              {message.sending ? <Badge>Sending</Badge> : null}
            </p>
            <p className="break-words text-ink-2">{message.text}</p>
          </li>
        ))}
      </ol>

      <form ref={formRef} action={sendAction} className="grid grid-cols-1 gap-3">
        <Field label="Message" htmlFor={textId} hint={`Up to ${MESSAGE_LIMITS.text} characters.`}>
          <Input
            id={textId}
            name="text"
            required
            maxLength={MESSAGE_LIMITS.text}
            autoComplete="off"
            aria-describedby={fieldDescriptionIds(textId).hintId}
          />
        </Field>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Switch name="fail" label="Make the next send fail" />
          <Button type="submit" variant="primary">
            Send message
          </Button>
        </div>
      </form>

      {/* An old error stays hidden while a new message is sending. */}
      <p aria-live="polite" className="min-h-6 break-words text-sm font-semibold text-danger">
        {error && !sending ? error : ""}
      </p>
    </div>
  );
}
