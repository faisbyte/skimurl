"use client";

import { useRouter } from "next/navigation";

import { api } from "~/trpc/react";
import { ClaimGuestLinks } from "./claim-guest-links";
import { LinksTable, type LinkRow } from "./links-table";
import { ShortenForm } from "./shorten-form";

export function DashboardShorten({
  origin,
  defaultUrl,
}: {
  origin: string;
  defaultUrl?: string;
}) {
  const router = useRouter();
  const create = api.link.create.useMutation();
  return (
    <ShortenForm
      origin={origin}
      defaultUrl={defaultUrl}
      onCreate={async (input) => {
        try {
          const link = await create.mutateAsync(input);
          router.refresh();
          return { ok: true, slug: link.slug };
        } catch (e) {
          return {
            ok: false,
            error:
              e instanceof Error ? e.message : "Could not shorten that link",
          };
        }
      }}
    />
  );
}

export function DashboardLinks({
  links,
  origin,
}: {
  links: LinkRow[];
  origin: string;
}) {
  const router = useRouter();
  const remove = api.link.delete.useMutation({
    onSuccess: () => router.refresh(),
  });
  return (
    <LinksTable
      links={links}
      origin={origin}
      onDelete={async (id) => {
        await remove.mutateAsync({ id });
      }}
    />
  );
}

export function DashboardClaim() {
  const router = useRouter();
  const claim = api.link.claim.useMutation();
  return (
    <ClaimGuestLinks
      claim={async (tokens) => (await claim.mutateAsync({ tokens })).claimed}
      onClaimed={() => router.refresh()}
    />
  );
}
