import { io } from "next/cache";
import { Suspense, type ReactNode } from "react";
import type { Issue, IssueComment, Repository } from "../_lib/fixtures";
import { getContributors, getNewestComment, getOpenIssues, getRepository } from "../_lib/data";
import { formatCount } from "../_lib/format";
import { timed } from "../_lib/timing";
import { PanelSkeleton } from "./panel-skeleton";

/**
 * Nested Suspense demo (Server Components only).
 *
 * The same three queries rendered two ways:
 * - <WaterfallParts>: one async component awaits them one after another,
 *   inside a single boundary. Each query starts when the previous one ends.
 * - <ParallelParts>: one async component per query, each in its own
 *   boundary. Siblings start rendering together, so the queries overlap and
 *   each part streams in when its own data is ready. The newest comment's
 *   boundary is nested inside the issues boundary, so it can't reveal before
 *   the issues do, even though its query is faster.
 *
 * Every part awaits io() first, then records when its query started and
 * finished, in ms since the request's start (see ../_lib/timing.ts).
 */

type Timing = { startedAt: number; readyAt: number };

/** Bars are drawn against this many milliseconds. */
const SCALE_MS = 1500;

const percentOfScale = (ms: number) => `${Math.min(100, Math.max(0, (ms / SCALE_MS) * 100))}%`;

function TimingRow({ label, timing }: { label?: string; timing: Timing }) {
  return (
    <div className="grid gap-1">
      <p className="flex flex-wrap justify-between gap-x-3 text-xs text-ink-3">
        {label ? <span className="font-semibold text-ink-2">{label}</span> : null}
        <span className="tabular-nums">
          started at {timing.startedAt} ms, ready at {timing.readyAt} ms
        </span>
      </p>
      {/* Decorative: the text above carries the same numbers. */}
      <div aria-hidden="true" className="relative h-2 overflow-hidden rounded bg-sunken">
        <div
          className="absolute inset-y-0 rounded bg-server"
          style={{ left: percentOfScale(timing.startedAt), width: percentOfScale(timing.readyAt - timing.startedAt) }}
        />
      </div>
    </div>
  );
}

function PartCard({ title, timing, children }: { title: string; timing: Timing; children: ReactNode }) {
  return (
    <section aria-label={title} className="grid gap-2 rounded-lg border border-rule bg-paper p-3">
      <h5 className="text-sm font-bold text-ink">{title}</h5>
      <div className="text-sm text-ink-2">{children}</div>
      <TimingRow timing={timing} />
    </section>
  );
}

function RepositorySummary({ repository }: { repository: Repository }) {
  return (
    <p>
      <strong className="text-ink">{repository.name}</strong>: {repository.description}{" "}
      {formatCount(repository.stars)} stars, {repository.license} license.
    </p>
  );
}

function ContributorList({ names }: { names: string[] }) {
  return <p>{names.join(", ")}</p>;
}

function IssueList({ issues }: { issues: Issue[] }) {
  return (
    <ul className="grid gap-0.5">
      {issues.map((issue) => (
        <li key={issue.number}>
          <span className="tabular-nums text-ink-3">#{issue.number}</span> {issue.title}
        </li>
      ))}
    </ul>
  );
}

function CommentQuote({ comment }: { comment: IssueComment }) {
  return (
    <p>
      <strong className="text-ink">{comment.author}</strong> on #{comment.issue}: {comment.body}
    </p>
  );
}

/* ------------------------------------------------------------- waterfall */

async function WaterfallParts() {
  await io();
  // Three awaits in a row: each query starts only after the previous one returns.
  const repository = await timed(getRepository);
  const contributors = await timed(getContributors);
  const issues = await timed(getOpenIssues);

  return (
    <section aria-label="Waterfall result" className="grid gap-3 rounded-lg border border-rule bg-paper p-3">
      <RepositorySummary repository={repository.value} />
      <ContributorList names={contributors.value} />
      <IssueList issues={issues.value} />
      <div className="grid gap-2 border-t border-rule pt-3">
        <TimingRow label="Repository" timing={repository} />
        <TimingRow label="Contributors" timing={contributors} />
        <TimingRow label="Open issues" timing={issues} />
      </div>
      <p className="text-sm text-ink-2">
        The whole boundary waited for the last query: it revealed at about{" "}
        <strong className="tabular-nums text-ink">{issues.readyAt} ms</strong>.
      </p>
    </section>
  );
}

export function WaterfallVersion() {
  return (
    <Suspense fallback={<PanelSkeleton label="Waiting for all three queries" lines={6} />}>
      <WaterfallParts />
    </Suspense>
  );
}

/* -------------------------------------------------------------- parallel */

async function RepositoryPart() {
  await io();
  const { value, startedAt, readyAt } = await timed(getRepository);
  return (
    <PartCard title="Repository" timing={{ startedAt, readyAt }}>
      <RepositorySummary repository={value} />
    </PartCard>
  );
}

async function ContributorsPart() {
  await io();
  const { value, startedAt, readyAt } = await timed(getContributors);
  return (
    <PartCard title="Contributors" timing={{ startedAt, readyAt }}>
      <ContributorList names={value} />
    </PartCard>
  );
}

async function IssuesPart() {
  await io();
  const { value, startedAt, readyAt } = await timed(getOpenIssues);
  return (
    <PartCard title="Open issues" timing={{ startedAt, readyAt }}>
      <IssueList issues={value} />
    </PartCard>
  );
}

async function NewestCommentPart() {
  await io();
  const { value, startedAt, readyAt } = await timed(getNewestComment);
  return (
    <PartCard title="Newest comment (nested boundary)" timing={{ startedAt, readyAt }}>
      <CommentQuote comment={value} />
    </PartCard>
  );
}

export function ParallelVersion() {
  return (
    <div className="grid gap-3">
      <Suspense fallback={<PanelSkeleton label="Loading the repository" lines={2} />}>
        <RepositoryPart />
      </Suspense>
      <Suspense fallback={<PanelSkeleton label="Loading contributors" lines={2} />}>
        <ContributorsPart />
      </Suspense>
      <Suspense fallback={<PanelSkeleton label="Loading open issues" lines={4} />}>
        {/* Both children start rendering at once. The outer boundary waits for IssuesPart. */}
        <div className="grid gap-3">
          <IssuesPart />
          <div className="border-l-2 border-rule pl-3">
            <Suspense fallback={<PanelSkeleton label="Loading the newest comment" lines={2} />}>
              <NewestCommentPart />
            </Suspense>
          </div>
        </div>
      </Suspense>
    </div>
  );
}
