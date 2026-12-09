"use client";

import { useId } from "react";
import { useFormStatus } from "react-dom";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Badge } from "@/components/ui/badge";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input, Textarea } from "@/components/ui/input";
import { postComment, subscribeToDigest } from "../_lib/actions";
import { SubmitButton } from "./submit-button";

/**
 * Live demo for /actions#use-form-status: two unrelated forms reuse the same
 * <SubmitButton>, and neither passes it a prop about pending state.
 *
 * This component also calls useFormStatus() itself. It renders the forms, so
 * no <form> is above it, and its `pending` stays false. That is the classic
 * mistake, shown here without breaking anything.
 */
export function FormStatusDemo() {
  const commentId = useId();
  const emailId = useId();
  const events = useEventLogStore();
  const outsideStatus = useFormStatus();

  // Each form action calls a Server Action and logs its answer.
  async function sendComment(formData: FormData) {
    const result = await postComment(formData);
    events.log(result.message, result.ok ? "success" : "warn");
  }

  async function subscribe(formData: FormData) {
    const result = await subscribeToDigest(formData);
    events.log(result.message, result.ok ? "success" : "warn");
  }

  return (
    // grid-cols-1 (minmax(0, 1fr)) keeps a long unbroken value in the preview or the log from widening the page.
    <div className="grid grid-cols-1 gap-4">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <form action={sendComment} className="grid grid-cols-1 content-start gap-3 rounded-lg border border-rule bg-paper p-4">
          <Field label="Comment" htmlFor={commentId} hint="Up to 140 characters.">
            <Textarea
              id={commentId}
              name="comment"
              required
              maxLength={140}
              rows={2}
              aria-describedby={fieldDescriptionIds(commentId).hintId}
            />
          </Field>
          <SubmitButton pendingLabel="Posting…" previewField="comment">
            Post comment
          </SubmitButton>
        </form>

        <form action={subscribe} className="grid grid-cols-1 content-start gap-3 rounded-lg border border-rule bg-paper p-4">
          <Field label="Email for the weekly digest" htmlFor={emailId} hint="Any address that looks like an email.">
            <Input
              id={emailId}
              name="email"
              type="email"
              required
              autoComplete="email"
              aria-describedby={fieldDescriptionIds(emailId).hintId}
            />
          </Field>
          <SubmitButton pendingLabel="Subscribing…" previewField="email">
            Subscribe
          </SubmitButton>
        </form>
      </div>

      <p className="flex flex-wrap items-center gap-2 text-sm text-ink-2">
        <Badge>pending: {String(outsideStatus.pending)}</Badge>
        <span>
          What <code className="inline-code">useFormStatus()</code> returns in the component that renders both forms.
        </span>
      </p>

      <EventLog store={events} title="What the server answered" />
    </div>
  );
}
