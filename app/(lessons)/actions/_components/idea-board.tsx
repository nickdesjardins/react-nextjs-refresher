import { useId } from "react";
import { Boundary } from "@/components/lesson/boundary";
import { Button } from "@/components/ui/button";
import { Field, fieldDescriptionIds } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { IdeaList } from "../_demos/idea-list";
import { addIdea, addIdeaWithVote } from "../_lib/actions";
import { IDEA_LIMITS } from "../_lib/idea-types";
import { getIdeas } from "../_lib/store";

/**
 * Server Components for /actions#actions-outside-forms.
 *
 * <IdeaBoard> reads the ideas (a cached read tagged "actions:ideas") and
 * passes them to the client list. <AddIdeaForm> stays on the server: one
 * form, two submit buttons, two actions.
 */
export async function IdeaBoard() {
  const ideas = await getIdeas();

  return (
    <div className="grid grid-cols-1 gap-4">
      <Boundary kind="client" label="<IdeaList> (client)">
        <IdeaList ideas={ideas} />
      </Boundary>
      <Boundary kind="server" label="<AddIdeaForm> (server)">
        <AddIdeaForm />
      </Boundary>
    </div>
  );
}

function AddIdeaForm() {
  const titleId = useId();

  return (
    // The form's own action runs for plain submits; a button's formAction overrides it.
    <form action={addIdea} className="grid grid-cols-1 gap-3">
      <Field label="New idea" htmlFor={titleId} hint={`3 to ${IDEA_LIMITS.title} characters. The board keeps the newest ${IDEA_LIMITS.board}.`}>
        <Input
          id={titleId}
          name="title"
          required
          minLength={3}
          maxLength={IDEA_LIMITS.title}
          autoComplete="off"
          aria-describedby={fieldDescriptionIds(titleId).hintId}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <Button type="submit">Add idea</Button>
        <Button type="submit" formAction={addIdeaWithVote}>
          Add it with my vote
        </Button>
      </div>
    </form>
  );
}
