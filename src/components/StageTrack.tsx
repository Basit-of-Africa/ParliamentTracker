/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { LegislativeStage } from "../types";

/** The path a bill takes, in order. Vetoed/rejected is a terminal state outside it. */
export const STAGE_ORDER: LegislativeStage[] = [
  LegislativeStage.FIRST_READING,
  LegislativeStage.SECOND_READING,
  LegislativeStage.COMMITTEE_ASSIGNMENT,
  LegislativeStage.REPORT,
  LegislativeStage.THIRD_READING,
  LegislativeStage.HARMONIZATION,
  LegislativeStage.ASSENT,
];

/** Plain-language label for a stage, as a reader would say it. */
export function stageLabel(stage: LegislativeStage): string {
  switch (stage) {
    case LegislativeStage.COMMITTEE_ASSIGNMENT:
      return "In committee";
    case LegislativeStage.REPORT:
      return "Committee report";
    case LegislativeStage.HARMONIZATION:
      return "Harmonisation";
    case LegislativeStage.ASSENT:
      return "Signed into law";
    case LegislativeStage.VETOED:
      return "Vetoed or rejected";
    default:
      return stage;
  }
}

/** Formats an ISO date (YYYY-MM-DD) as "1 Jul 2024"; returns the input if it can't be parsed. */
export function formatDate(value: string | undefined): string {
  if (!value) return "";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(value);
  if (!match) return value;
  const date = new Date(Date.UTC(Number(match[1]), Number(match[2]) - 1, Number(match[3])));
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
}

/**
 * A row of seven short ticks showing how far a bill has travelled.
 * Filled ticks are stages already reached; the label carries the meaning,
 * the ticks are a quick visual.
 */
export function StageTrack({ stage, className = "" }: { stage: LegislativeStage; className?: string }) {
  const vetoed = stage === LegislativeStage.VETOED;
  const reached = vetoed ? -1 : STAGE_ORDER.indexOf(stage);
  const signed = stage === LegislativeStage.ASSENT;

  return (
    <div className={`flex gap-[3px] ${className}`} aria-hidden="true">
      {STAGE_ORDER.map((s, i) => (
        <span
          key={s}
          className={`h-1.5 flex-1 ${
            vetoed
              ? "bg-alert/25"
              : i <= reached
              ? signed
                ? "bg-accent"
                : "bg-ink"
              : "bg-rule"
          }`}
        />
      ))}
    </div>
  );
}
