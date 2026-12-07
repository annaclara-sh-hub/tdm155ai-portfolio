import Link from "next/link";
import { course, readGroups, readHome } from "../lib/content.mjs";
import Markdown from "./components/Markdown.jsx";
import { SiteFooter } from "./components/Chrome.jsx";

// Read the Markdown on each request so new pages appear on refresh.
export const dynamic = "force-dynamic";

// The home page is the portfolio's table of contents: one tile per week, then every page in every week.
export default async function Home() {
  const [home, groups] = await Promise.all([readHome(), readGroups()]);
  const intro = home?.content.replace(/^\s*#\s+[^\n]+(?:\r?\n|$)/, "").trim();
  const total = groups.reduce((sum, group) => sum + group.docs.length, 0);
  return (
    <>
      <main id="main">
        <section className="hero" aria-labelledby="portfolio-title">
          <p className="eyebrow">{course.code} · {course.title}</p>
          <h1 id="portfolio-title">{course.author}<span className="sr-only">: </span><span className="hero-sub">portfolio, {course.theme.toLowerCase()}</span></h1>
          <p className="hero-meta">{course.date} · {total} {total === 1 ? "page" : "pages"} across {groups.length} {groups.length === 1 ? "week" : "weeks"}</p>
          {intro && <div className="prose hero-intro"><Markdown doc={home} source={intro} /></div>}
        </section>
        <section className="lists-section" id="weeks" aria-labelledby="the-weeks">
          <header className="section-head">
            <p className="eyebrow">The work</p>
            <h2 id="the-weeks">Week by week</h2>
            <p>Each week opens with the assignment, then what I made for it.</p>
          </header>
          {groups.length > 0 && (
            <nav className="group-tiles" aria-label="Weeks">
              {groups.map((group) => (
                <Link className="group-tile" href={group.href} key={group.key}>
                  <span className="eyebrow">{group.readme?.data?.eyebrow || group.title} · {group.docs.length} {group.docs.length === 1 ? "page" : "pages"}</span>
                  <h2>{group.readme?.data?.headline || group.title}</h2>
                  {group.description && <p>{group.description}</p>}
                </Link>
              ))}
            </nav>
          )}
          <section className="lists-index" aria-label="Every page">
            {groups.map((group) => (
              <section className="index-group" key={group.key} id={group.key}>
                <h2><Link href={group.href}>{group.title}</Link></h2>
                {group.docs.map((doc) => (
                  <Link className="index-row" href={doc.href} key={doc.href}>
                    <span className="index-title">{doc.title}</span>
                    <span className="index-metric">{doc.data.status === "idea" ? "ideas · not made yet" : doc.data.kind || ""}</span>
                    <span />
                  </Link>
                ))}
                {group.docs.length === 0 && <p className="index-empty">Nothing here yet.</p>}
              </section>
            ))}
          </section>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
