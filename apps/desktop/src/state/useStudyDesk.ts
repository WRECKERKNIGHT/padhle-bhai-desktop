import { useCallback, useEffect, useState } from "react";
import { addMockDay, buildPlan, lightenDay, toggleBlock as togglePlannerBlock } from "../lib/planner";
import type { Note, Planner, Profile } from "../lib/types";

export type DeskSnapshot = {
  profile: Profile | null;
  planner: Planner | null;
  notes: Note[];
  focusMinutes: number;
  practiceSessions: number;
  updatedAt: number;
};

const STORAGE_KEY = "padhle-bhai-desktop-v2";

const defaultState: DeskSnapshot = {
  profile: null,
  planner: null,
  notes: [],
  focusMinutes: 0,
  practiceSessions: 0,
  updatedAt: 0,
};

const id = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`);

export function useStudyDesk() {
  const [state, setState] = useState<DeskSnapshot>(defaultState);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<DeskSnapshot>;
        setState({ ...defaultState, ...parsed, updatedAt: typeof parsed.updatedAt === "number" ? parsed.updatedAt : 0 });
      }
    } catch {
      setState(defaultState);
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      return;
    }
  }, [hydrated, state]);

  const start = useCallback((profile: Profile) => {
    setState((previous) => ({ ...previous, profile, planner: buildPlan(profile, profile.intent), updatedAt: Date.now() }));
  }, []);

  const regenerate = useCallback(
    (instruction: string) => {
      if (!state.profile) return "Set up your desk first, then I can rebuild the plan.";
      const planner = buildPlan(state.profile, instruction);
      setState((previous) => ({ ...previous, planner, updatedAt: Date.now() }));
      return "Plan rebuilt from your instruction. Progress markers have been reset for the new sequence.";
    },
    [state.profile],
  );

  const lighten = useCallback(
    (dayIndex: number) => {
      if (!state.planner) return "No saved plan to lighten yet.";
      setState((previous) => ({
        ...previous,
        planner: previous.planner ? lightenDay(previous.planner, dayIndex) : null,
        updatedAt: Date.now(),
      }));
      return "Day lightened. Same direction, smaller load.";
    },
    [state.planner],
  );

  const addMock = useCallback(
    (dayIndex: number) => {
      if (!state.planner) return "No saved plan to update yet.";
      setState((previous) => ({
        ...previous,
        planner: previous.planner ? addMockDay(previous.planner, dayIndex) : null,
        updatedAt: Date.now(),
      }));
      return "Mock block added with review time after it.";
    },
    [state.planner],
  );

  const togglePlannerItem = useCallback((dayId: string, blockId: string) => {
    setState((previous) => ({
      ...previous,
      planner: previous.planner ? togglePlannerBlock(previous.planner, dayId, blockId) : null,
      updatedAt: Date.now(),
    }));
  }, []);

  const addNote = useCallback((title: string, body: string, subject: string) => {
    const cleanBody = body.trim();
    if (!cleanBody) return;
    const note: Note = {
      id: id(),
      title: title.trim() || "Quick note",
      body: cleanBody,
      subject,
      createdAt: new Date().toISOString(),
    };
    setState((previous) => ({ ...previous, notes: [note, ...previous.notes], updatedAt: Date.now() }));
  }, []);

  const deleteNote = useCallback((noteId: string) => {
    setState((previous) => ({ ...previous, notes: previous.notes.filter((note) => note.id !== noteId), updatedAt: Date.now() }));
  }, []);

  const recordFocus = useCallback((minutes: number) => {
    setState((previous) => ({ ...previous, focusMinutes: previous.focusMinutes + minutes, updatedAt: Date.now() }));
  }, []);

  const recordPractice = useCallback(() => {
    setState((previous) => ({ ...previous, practiceSessions: previous.practiceSessions + 1, updatedAt: Date.now() }));
  }, []);

  const applySnapshot = useCallback((snapshot: Partial<DeskSnapshot>) => {
    setState((previous) => ({
      profile: "profile" in snapshot ? snapshot.profile ?? null : previous.profile,
      planner: "planner" in snapshot ? snapshot.planner ?? null : previous.planner,
      notes: Array.isArray(snapshot.notes) ? snapshot.notes : previous.notes,
      focusMinutes: typeof snapshot.focusMinutes === "number" ? snapshot.focusMinutes : previous.focusMinutes,
      practiceSessions: typeof snapshot.practiceSessions === "number" ? snapshot.practiceSessions : previous.practiceSessions,
      updatedAt: typeof snapshot.updatedAt === "number" ? snapshot.updatedAt : Date.now(),
    }));
  }, []);

  const reset = useCallback(() => setState({ ...defaultState, updatedAt: Date.now() }), []);

  return {
    ...state,
    hydrated,
    start,
    regenerate,
    lighten,
    addMock,
    togglePlannerItem,
    addNote,
    deleteNote,
    recordFocus,
    recordPractice,
    applySnapshot,
    reset,
  };
}
