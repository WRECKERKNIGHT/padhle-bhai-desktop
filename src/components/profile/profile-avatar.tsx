import Image from "next/image";
import { effectFor, themeFor } from "@/lib/profile-data";
import type { Profile } from "@/lib/types";
import { cn } from "@/lib/utils";

type ProfileAvatarProps = {
  profile: Profile | null;
  size?: number;
  showStatus?: boolean;
  className?: string;
};

export function ProfileAvatar({ profile, size = 36, showStatus = false, className }: ProfileAvatarProps) {
  const theme = themeFor(profile?.banner);
  const effect = effectFor(profile?.equippedEffect);
  const avatar = profile?.avatar?.trim();
  const isImage = Boolean(avatar?.startsWith("data:image/"));

  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-visible rounded-full bg-ink-2 ring-2",
        theme.ring,
        effect.className,
        className,
      )}
      style={{ width: size, height: size }}
    >
      {isImage && avatar ? (
        <span className="relative block h-full w-full overflow-hidden rounded-full">
          <Image src={avatar} alt="" width={size} height={size} unoptimized className="h-full w-full object-cover" />
        </span>
      ) : (
        <span aria-hidden="true" style={{ fontSize: Math.max(13, Math.round(size * 0.5)) }}>
          {avatar || "🧑‍🎓"}
        </span>
      )}
      {showStatus ? (
        <span
          className={cn("absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-ink", theme.dot)}
          aria-label="Online"
        />
      ) : null}
    </span>
  );
}
