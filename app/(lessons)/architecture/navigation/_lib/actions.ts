"use server";

/**
 * Server Action for /architecture/navigation#imperative-navigation.
 *
 * redirect() throws a special error (NEXT_REDIRECT) that Next catches to
 * navigate, so it is called last and never inside a try block. In a Server
 * Action it pushes a history entry by default.
 */
import { redirect } from "next/navigation";
import { type OpenMessageState, parseMessageId } from "./open-message-types";
import { messageHref } from "./playground";

export async function openMessage(_previous: OpenMessageState, formData: FormData): Promise<OpenMessageState> {
  // Anyone can call this endpoint with any payload: validate here, not only in the form.
  const parsed = parseMessageId(formData.get("id"));
  if (!parsed.ok) return { error: parsed.error, value: parsed.value };

  redirect(messageHref(parsed.id));
}
