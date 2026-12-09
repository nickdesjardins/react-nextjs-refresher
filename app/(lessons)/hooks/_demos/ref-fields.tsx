"use client";

import { type ComponentProps, type Ref, useId, useImperativeHandle, useRef } from "react";
import { EventLog, useEventLogStore } from "@/components/demo/event-log";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

/**
 * Live demo for /hooks#refs: `ref` as a regular prop, and useImperativeHandle.
 * A Client Component: refs and event handlers only exist in the browser.
 */

type TextFieldProps = ComponentProps<"input"> & { label: string };

/**
 * React 19: `ref` arrives as a regular prop (ComponentProps<"input"> includes
 * it). TextField passes it straight to the <input>, so the parent's ref
 * holds the DOM node. No forwardRef wrapper.
 */
export function TextField({ ref, label, ...props }: TextFieldProps) {
  const id = useId();
  return (
    <Field label={label} htmlFor={id}>
      <Input ref={ref} id={id} {...props} />
    </Field>
  );
}

/** What SearchField exposes through its ref, instead of the whole <input>. */
export type SearchHandle = { focus: () => void; clear: () => void };

/**
 * useImperativeHandle takes the `ref` prop directly and decides what the
 * parent sees. The real <input> stays private behind a ref of its own.
 */
export function SearchField({ ref, label }: { ref?: Ref<SearchHandle>; label: string }) {
  const id = useId();
  const inputRef = useRef<HTMLInputElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      focus: () => inputRef.current?.focus(),
      clear: () => {
        if (inputRef.current) inputRef.current.value = "";
      },
    }),
    [],
  );

  return (
    <Field label={label} htmlFor={id}>
      <Input ref={inputRef} id={id} type="search" defaultValue="useImperativeHandle" />
    </Field>
  );
}

export function RefFieldsDemo() {
  // useRef<T>(null): React 19's types need the argument.
  const nameRef = useRef<HTMLInputElement>(null);
  const searchRef = useRef<SearchHandle>(null);
  const events = useEventLogStore();

  // Refs are read in event handlers, after React has attached them.
  function inspectRefs() {
    const input = nameRef.current;
    events.log(`nameRef.current is ${input ? `an <${input.tagName.toLowerCase()}> element` : "null"}`);
    const handle = searchRef.current;
    events.log(`searchRef.current is ${handle ? `{ ${Object.keys(handle).join(", ")} }` : "null"}`);
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-4 sm:grid-cols-2">
        <TextField ref={nameRef} label="Name" defaultValue="Ada" autoComplete="off" />
        <SearchField ref={searchRef} label="Search" />
      </div>

      <div className="flex flex-wrap gap-2">
        <Button onClick={() => nameRef.current?.focus()}>Focus the name field</Button>
        <Button
          onClick={() => {
            searchRef.current?.clear();
            searchRef.current?.focus();
          }}
        >
          Clear and focus the search field
        </Button>
        <Button variant="ghost" onClick={inspectRefs}>
          Log what each ref holds
        </Button>
      </div>

      <EventLog store={events} title="What the refs hold" />
    </div>
  );
}
