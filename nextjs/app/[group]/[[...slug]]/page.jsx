import { notFound } from "next/navigation";
import { readGroups } from "../../../lib/content.mjs";
import { cdByWeek } from "../../../archive/cds.mjs";
import WeekShell from "../../components/week/WeekShell.jsx";
import LinerNotes from "../../components/week/LinerNotes.jsx";
import { layouts } from "../../components/weeks/index.js";

// Prerendered at build time, so the client can prefetch a CD's page in full while the visitor is on the shelf and
// the opening animation never waits on a server round trip (a dynamic page can't be prefetched; each click used to
// wait 0.5–2.5 s for a fresh render). `next dev` still renders on every request, so Markdown edits show on refresh
// there; a production build picks them up when it is rebuilt.
export async function generateStaticParams() {
  const groups = await readGroups();
  return groups
    .filter((group) => cdByWeek(group.key))
    .flatMap((group) => [{ group: group.key, slug: [] }, ...group.docs.map((doc) => ({ group: group.key, slug: [doc.slug] }))]);
}

async function find(params) {
  const { group: key, slug = [] } = await params;
  const groups = await readGroups();
  const group = groups.find((entry) => entry.key === key);
  const doc = group && slug.length === 1 ? group.docs.find((entry) => entry.slug === decodeURIComponent(slug[0])) : null;
  return { group, doc, slug };
}

export async function generateMetadata({ params }) {
  const { group, doc } = await find(params);
  if (!group) return {};
  const cd = cdByWeek(group.key);
  const album = cd ? `CD ${String(cd.n).padStart(2, "0")} · ${cd.album}` : group.title;
  return { title: doc ? `${doc.title} · ${album}` : album, description: doc?.description || group.description };
}

// /week-N is the album interior (one art-directed layout per week); /week-N/<page> is that page's liner notes.
export default async function ContentPage({ params }) {
  const { group, doc, slug } = await find(params);
  const cd = group && cdByWeek(group.key);
  if (!group || !cd || slug.length > 1 || (slug.length === 1 && !doc)) notFound();

  const tracks = group.docs.map((d) => ({ href: d.href, slug: d.slug, title: d.title, kind: d.data.kind || "", status: d.data.status || "" }));
  const byslug = Object.fromEntries(group.docs.map((d) => [d.slug, d]));
  const Layout = layouts[cd.n];

  return (
    <WeekShell n={cd.n} tracks={tracks} page={doc ? doc.slug : null}>
      {doc
        ? <LinerNotes cd={cd} group={group} doc={doc} />
        : <Layout cd={cd} readme={group.readme} docs={group.docs} page={byslug} />}
    </WeekShell>
  );
}
