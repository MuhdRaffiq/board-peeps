"use client";

import { useEffect } from "react";
import { track, type EventType } from "@/lib/track";

export function Tracker({ type, once }: { type: EventType; once: string }) {
  useEffect(() => track(type, once), [type, once]);
  return null;
}
