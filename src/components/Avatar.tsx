import { useState } from "react";
import { cn } from "@/lib/utils";

interface AvatarProps {
  name?: string;
  picture?: string;
  className?: string;
}

const initials = (name?: string) =>
  (name ?? "")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((word) => word[0].toUpperCase())
    .join("") || "?";

/** The picture of a user, or the initials when there is none or it fails to load. */
function Avatar({ name, picture, className }: AvatarProps) {
  const [failedPicture, setFailedPicture] = useState<string>();
  const base = cn("size-16 shrink-0 rounded-full border border-white/20", className);

  if (picture && picture !== failedPicture) {
    return (
      <img
        src={picture}
        alt={name ?? "User"}
        className={cn(base, "object-cover")}
        onError={() => setFailedPicture(picture)}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={cn("grid place-items-center bg-accent text-lg font-medium text-lavender", base)}
    >
      {initials(name)}
    </span>
  );
}

export default Avatar;
