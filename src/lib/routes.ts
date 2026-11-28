import type { Planner, Profile } from "./types";

export type EntryState = {
  profile: Profile | null;
  planner: Planner | null;
  tourSeenAt: string | null;
  guestMode: boolean;
  signedIn: boolean;
};

export function destinationFor(state: EntryState) {
  if (!state.signedIn && !state.guestMode) return "/signup";
  if (state.profile) {
    if (!state.planner) return "/onboarding?phase=planner";
    if (!state.tourSeenAt) return "/welcome";
    return "/app";
  }
  return "/onboarding";
}
