import { readGroups } from "../lib/content.mjs";
import { cds } from "../archive/cds.mjs";
import Shelf from "./components/shelf/Shelf.jsx";

// Prerendered at build time (see app/[group]/[[...slug]]/page.jsx): going back to the shelf doesn't wait on the
// server. `next dev` still reads the Markdown on every request.

// The landing page: twelve records on a shelf. The words on the shelf card come from each week's README.
export default async function Home() {
  const groups = await readGroups();
  const albums = cds.map((cd) => {
    const g = groups.find((x) => x.key === cd.week);
    return { n: cd.n, eyebrow: g?.readme?.data?.eyebrow || `Week ${cd.n}`, headline: g?.readme?.data?.headline || "", description: g?.description || "" };
  });
  return <Shelf albums={albums} />;
}
