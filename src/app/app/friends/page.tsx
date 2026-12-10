"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  Focus,
  Loader2,
  MessageSquare,
  Moon,
  Send,
  Trash2,
  UserPlus,
  Users,
  Wifi,
  X,
} from "lucide-react";
import { ProfileAvatar } from "@/components/profile/profile-avatar";
import { Button, ButtonLink } from "@/components/ui/button";
import { PageLoader } from "@/components/ui/page-loader";
import {
  acceptFriendRequest,
  cancelFriendRequest,
  declineFriendRequest,
  isFriendsReady,
  loadFriends,
  removeFriend,
  sendFriendRequestByCode,
  subscribeFriends,
  touchFriendPresence,
  type FriendProfile,
  type FriendsData,
  type FriendStatus,
} from "@/lib/friends";
import { useStore } from "@/lib/store";
import type { Profile } from "@/lib/types";
import { useMounted } from "@/lib/use-mounted";
import { cn } from "@/lib/utils";

const statusOptions: { id: Exclude<FriendStatus, "offline">; label: string; icon: typeof Wifi }[] = [
  { id: "online", label: "Online", icon: Wifi },
  { id: "focus", label: "Focus", icon: Focus },
  { id: "away", label: "Away", icon: Moon },
];

function errorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Kuch gadbad ho gayi.";
}

function avatarProfile(profile: FriendProfile): Profile {
  return {
    name: profile.name,
    klass: "",
    exam: profile.exam,
    attemptYear: "",
    level: profile.level,
    petName: "Bhai",
    petColor: "lime",
    avatar: profile.avatar,
    banner: profile.banner,
    equippedEffect: profile.equippedEffect,
    status: profile.status,
  };
}

export default function FriendsPage() {
  const mounted = useMounted();
  const profile = useStore((state) => state.profile);
  const [ready, setReady] = useState(false);
  const [data, setData] = useState<FriendsData | null>(null);
  const [code, setCode] = useState("");
  const [myStatus, setMyStatus] = useState<Exclude<FriendStatus, "offline">>("online");
  const [statusDetail, setStatusDetail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<{ text: string; ok: boolean } | null>(null);
  const presenceRef = useRef({ status: myStatus, detail: statusDetail });

  useEffect(() => {
    if (!mounted) return;
    let active = true;
    void isFriendsReady().then((value) => {
      if (active) setReady(value);
    });
    return () => {
      active = false;
    };
  }, [mounted]);

  useEffect(() => {
    presenceRef.current = { status: myStatus, detail: statusDetail };
  }, [myStatus, statusDetail]);

  const refresh = useCallback(async () => {
    try {
      setData(await loadFriends());
    } catch (error) {
      setNotice({ text: errorMessage(error), ok: false });
    }
  }, []);

  useEffect(() => {
    if (!mounted || !ready) return;
    const kickoff = window.setTimeout(() => void refresh(), 0);
    const unsubscribe = subscribeFriends(() => void refresh());
    const beat = () => {
      void touchFriendPresence(presenceRef.current.status, presenceRef.current.detail).catch(() => undefined);
    };
    beat();
    const timer = window.setInterval(beat, 60_000);
    return () => {
      window.clearTimeout(kickoff);
      unsubscribe();
      window.clearInterval(timer);
    };
  }, [mounted, ready, refresh]);

  function show(text: string, ok = true) {
    setNotice({ text, ok });
    window.setTimeout(() => setNotice(null), 2600);
  }

  async function run(action: () => Promise<void>, success: string) {
    setBusy(true);
    setNotice(null);
    try {
      await action();
      await refresh();
      show(success);
    } catch (error) {
      show(errorMessage(error), false);
    } finally {
      setBusy(false);
    }
  }

  function sendRequest(event: FormEvent) {
    event.preventDefault();
    void run(async () => {
      await sendFriendRequestByCode(code);
      setCode("");
    }, "Request bhej diya.");
  }

  function setStatus(next: Exclude<FriendStatus, "offline">) {
    setMyStatus(next);
    void touchFriendPresence(next, statusDetail || profile?.status).catch(() => undefined);
  }

  function saveStatus() {
    void run(async () => {
      await touchFriendPresence(myStatus, statusDetail || profile?.status);
    }, "Status update ho gaya.");
  }

  async function copyCode() {
    if (!data?.myCode) return;
    try {
      await navigator.clipboard.writeText(data.myCode);
      show("Friend code copy ho gaya.");
    } catch {
      show(`Code: ${data.myCode}`);
    }
  }

  if (!mounted) {
    return <PageLoader label="Friends load ho rahe hain" />;
  }

  if (!ready) {
    return (
      <div className="mx-auto max-w-xl rounded-[1.5rem] border border-line bg-ink-2/60 p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-lime/10 text-lime">
          <UserPlus className="h-6 w-6" />
        </span>
        <h1 className="display mt-4 text-3xl">Friends need an account.</h1>
        <p className="mt-2 text-sm leading-relaxed text-paper/50">
          Online/offline status aur friend requests cloud pe chalte hain. Pehle account sync on kar lo.
        </p>
        <ButtonLink href="/app/account" className="mt-6">
          Open account <Send className="h-4 w-4" />
        </ButtonLink>
      </div>
    );
  }

  const onlineCount = data?.friends.filter((friend) => friend.status !== "offline").length ?? 0;

  return (
    <div className="mx-auto max-w-5xl space-y-7">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="mono-label text-lime">Together, not ranked</p>
          <h1 className="display mt-2 text-4xl sm:text-5xl">Friends</h1>
          <p className="mt-2 max-w-xl text-sm leading-relaxed text-paper/50">
            Code share karo, request bhejo, aur dekho kaun online hai. Yahan koi leaderboard nahi hai.
          </p>
        </div>
        <span className="rounded-full border border-lime/30 bg-lime/10 px-4 py-2 text-xs font-semibold text-lime">
          {onlineCount} online
        </span>
      </div>

      {notice ? (
        <div
          className={cn(
            "rounded-2xl border px-4 py-3 text-sm",
            notice.ok ? "border-lime/30 bg-lime/10 text-lime" : "border-tangerine/30 bg-tangerine/10 text-tangerine",
          )}
          role="status"
        >
          {notice.text}
        </div>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-2">
        <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-sky p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-6">
          <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">🔑</span>
          <div className="relative flex items-center gap-2">
            <Copy className="h-4 w-4 text-ink" />
            <h2 className="text-lg font-bold">Your friend code</h2>
          </div>
          <p className="relative mt-2 text-xs font-medium leading-relaxed text-ink/60">
            Ye code sirf trusted logon ko bhejo. Isse koi tumhare progress ke ranks nahi dekhega.
          </p>
          <div className="relative mt-4 flex flex-wrap items-center gap-3">
            <code className="rounded-xl border-2 border-ink bg-paper px-4 py-3 font-mono text-xl tracking-widest text-ink">
              {data?.myCode || "......"}
            </code>
            <Button onClick={() => void copyCode()} variant="outline" size="sm" disabled={!data?.myCode}>
              <Copy className="h-3.5 w-3.5" /> Copy
            </Button>
          </div>
        </section>

        <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-mint p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-6">
          <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">🟢</span>
          <div className="relative flex items-center gap-2">
            <Wifi className="h-4 w-4 text-ink" />
            <h2 className="text-lg font-bold">Your status</h2>
          </div>
          <div className="relative mt-4 flex flex-wrap gap-2">
            {statusOptions.map((option) => {
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => setStatus(option.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-full border-2 px-3 py-1.5 text-xs font-semibold transition",
                    myStatus === option.id
                      ? "border-ink bg-ink text-lime"
                      : "border-ink/25 text-ink/65 hover:border-ink hover:text-ink",
                  )}
                >
                  <Icon className="h-3.5 w-3.5" /> {option.label}
                </button>
              );
            })}
          </div>
          <div className="relative mt-4 flex gap-2">
            <input
              value={statusDetail}
              onChange={(event) => setStatusDetail(event.target.value)}
              maxLength={60}
              placeholder="Kya kar rahe ho?"
              className="min-w-0 flex-1 rounded-xl border-2 border-ink/25 bg-paper px-3 py-2.5 text-sm font-medium text-ink outline-none transition placeholder:text-ink/35 focus:border-ink"
            />
            <Button onClick={saveStatus} size="sm" disabled={busy}>
              Set
            </Button>
          </div>
        </section>
      </div>

      <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-butter p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-6">
        <span className="pointer-events-none absolute -right-3 -top-4 text-5xl opacity-20">🤝</span>
        <div className="relative flex items-center gap-2">
          <UserPlus className="h-4 w-4 text-ink" />
          <h2 className="text-lg font-bold">Add a friend</h2>
        </div>
        <form onSubmit={sendRequest} className="relative mt-4 flex flex-col gap-2 sm:flex-row">
          <input
            value={code}
            onChange={(event) => setCode(event.target.value.toUpperCase())}
            placeholder="PM-XXXXXX"
            maxLength={12}
            className="min-w-0 flex-1 rounded-xl border-2 border-ink/25 bg-paper px-3 py-3 font-mono text-sm font-semibold uppercase tracking-widest text-ink outline-none transition placeholder:text-ink/30 focus:border-ink"
          />
          <Button type="submit" disabled={busy}>
            {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />} Send request
          </Button>
        </form>
      </section>

      {data?.incoming.length ? (
        <section className="rounded-[1.5rem] border border-line bg-ink-2/60 p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Incoming requests</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {data.incoming.map((request) => (
              <div key={request.id} className="flex items-center gap-3 rounded-xl border border-line bg-ink p-3">
                <ProfileAvatar profile={avatarProfile(request.profile)} size={42} showStatus />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{request.profile.name}</p>
                  <p className="truncate text-[10px] text-paper/40">{request.profile.friendCode}</p>
                </div>
                <Button
                  size="sm"
                  disabled={busy}
                  onClick={() =>
                    void run(() => acceptFriendRequest(request.id), `${request.profile.name} ab friend hai.`)
                  }
                >
                  <Check className="h-3.5 w-3.5" /> Accept
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => void run(() => declineFriendRequest(request.id), "Request decline ho gaya.")}
                  aria-label="Decline request"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {data?.outgoing.length ? (
        <section className="rounded-[1.5rem] border border-line bg-ink-2/60 p-5 sm:p-6">
          <h2 className="text-lg font-semibold">Sent requests</h2>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {data.outgoing.map((request) => (
              <div key={request.id} className="flex items-center gap-3 rounded-xl border border-line bg-ink p-3">
                <ProfileAvatar profile={avatarProfile(request.profile)} size={42} />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{request.profile.name}</p>
                  <p className="truncate text-[10px] text-paper/40">Request pending</p>
                </div>
                <Button
                  size="sm"
                  variant="ghost"
                  disabled={busy}
                  onClick={() => void run(() => cancelFriendRequest(request.id), "Request wapas le liya.")}
                  aria-label="Cancel request"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="relative overflow-hidden rounded-[1.5rem] border-2 border-ink bg-paper p-5 text-ink shadow-[5px_5px_0_0_#0B0B0C] sm:p-6">
        <span className="pointer-events-none absolute -right-3 -top-4 text-6xl opacity-10">👥</span>
        <div className="relative flex items-center gap-2">
          <Users className="h-4 w-4 text-ink" />
          <h2 className="text-lg font-bold">Your friends</h2>
          <span className="ml-auto text-[11px] font-semibold text-ink/50">{data?.friends.length ?? 0} total</span>
        </div>
        <div className="mt-4 grid gap-2 sm:grid-cols-2">
          {data?.friends.length ? (
            data.friends.map((friend) => (
              <article key={friend.id} className="rounded-2xl border border-line bg-ink p-4">
                <div className="flex items-center gap-3">
                  <ProfileAvatar profile={avatarProfile(friend.profile)} size={48} showStatus />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold">{friend.profile.name}</p>
                    <p className="truncate text-[11px] text-paper/45">
                      <span
                        className={cn(
                          "mr-1.5 inline-block h-1.5 w-1.5 rounded-full",
                          friend.status === "offline" ? "bg-paper/30" : "bg-lime",
                        )}
                      />
                      {friend.detail}
                    </p>
                  </div>
                  <span className="text-[10px] uppercase tracking-wider text-paper/30">{friend.profile.exam}</span>
                </div>
                <div className="mt-4 flex gap-2">
                  <ButtonLink href="/app/chat" variant="outline" size="sm" className="flex-1">
                    <MessageSquare className="h-3.5 w-3.5" /> Chat
                  </ButtonLink>
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={busy}
                    onClick={() => {
                      if (window.confirm(`${friend.profile.name} ko friends se hataana hai?`)) {
                        void run(() => removeFriend(friend.id), "Friend remove ho gaya.");
                      }
                    }}
                    aria-label={`Remove ${friend.profile.name}`}
                  >
                    <Trash2 className="h-4 w-4 text-paper/40" />
                  </Button>
                </div>
              </article>
            ))
          ) : (
            <div className="col-span-full rounded-2xl border-2 border-dashed border-ink/25 px-4 py-10 text-center">
              <p className="text-sm font-semibold text-ink/65">Abhi koi friend nahi hai.</p>
              <p className="mt-1 text-xs font-medium text-ink/45">Upar code bhej kar pehla friend bana lo.</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
