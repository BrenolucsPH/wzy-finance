"use client";
/* eslint-disable @next/next/no-img-element -- Profile photos are private, already resized, and require the owner's session cookie. */
import { useState } from "react";
import { UserRound } from "lucide-react";
import type { Person } from "../../lib/client";
export function Avatar({
  user,
  small = false,
  large = false,
}: {
  user: Person | null;
  small?: boolean;
  large?: boolean;
}) {
  const [failedVersion, setFailedVersion] = useState<number>();
  return (
    <div
      className={`avatar ${small ? "small" : ""} ${large ? "account-avatar" : ""}`}
    >
      {user?.avatarVersion && failedVersion !== user.avatarVersion ? (
        <img
          src={"/api/account/avatar?v=" + user.avatarVersion}
          alt={"Foto de " + user.name}
          onError={() => setFailedVersion(user.avatarVersion)}
        />
      ) : (
        user?.name[0]?.toUpperCase() || <UserRound size={large ? 30 : 18} />
      )}
    </div>
  );
}
