import type { FaqItem } from "../lib/answers";
import { CHROME_WEB_STORE_URL } from "../lib/product";

export const PLATFORM_GUIDES = [
  { path: "/leetcode-to-github", name: "LeetCode" },
  { path: "/codeforces-to-github", name: "Codeforces" },
  { path: "/cses-to-github", name: "CSES" },
  { path: "/codechef-to-github", name: "CodeChef" },
  { path: "/geeksforgeeks-to-github", name: "GeeksforGeeks" },
] as const;

type PlatformGuideProps = {
  path: string;
  name: string;
  heading: string;
  intro: string;
  steps: [string, string][];
  folderExample: string;
  why: { title: string; body: string };
  faqs: FaqItem[];
};

export function PlatformGuide({
  path,
  name,
  heading,
  intro,
  steps,
  folderExample,
  why,
  faqs,
}: PlatformGuideProps) {
  const related = PLATFORM_GUIDES.filter((guide) => guide.path !== path);
  return (
    <main className="mx-auto min-h-[100dvh] max-w-4xl px-5 py-10 sm:px-8 sm:py-16">
      <nav aria-label="Breadcrumb" className="font-mono text-sm text-muted-foreground">
        <a className="font-bold text-primary" href="/">
          SolveBase
        </a>
        <span aria-hidden="true"> / </span>
        <span aria-current="page">{name} to GitHub</span>
      </nav>
      <article className="mt-14">
        <p className="font-mono text-xs font-bold uppercase tracking-[0.2em] text-accent">
          {name} → GitHub
        </p>
        <h1 className="mt-5 text-4xl font-black tracking-tight sm:text-6xl">{heading}</h1>
        <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted-foreground">{intro}</p>
        <a
          href={CHROME_WEB_STORE_URL}
          onClick={() =>
            window.gtag?.("event", "chrome_store_click", { link_location: path.slice(1) })
          }
          target="_blank"
          rel="noreferrer"
          className="cta-primary mt-8 inline-flex"
        >
          Install SolveBase free
        </a>
        <div className="mt-16 grid gap-8 sm:grid-cols-3">
          {steps.map(([title, body], index) => (
            <section key={title} className="border-t-2 border-foreground pt-4">
              <span className="font-mono text-sm text-accent">{index + 1}</span>
              <h2 className="mt-3 text-xl font-bold">{title}</h2>
              <p className="mt-2 text-sm leading-6 text-muted-foreground">{body}</p>
            </section>
          ))}
        </div>
        <p className="mt-6 text-sm leading-7 text-muted-foreground">
          Follow the{" "}
          <a href="/getting-started" className="font-semibold underline underline-offset-4">
            SolveBase setup guide
          </a>{" "}
          for installation steps, GitHub permissions, and help with missing submissions.
        </p>
        <section className="mt-16">
          <h2 className="text-3xl font-black">What your repository looks like</h2>
          <pre className="mt-6 overflow-x-auto border border-border p-5 font-mono text-sm leading-6">
            {folderExample}
          </pre>
        </section>
        <section className="mt-16 border-y border-border py-10">
          <h2 className="text-3xl font-black">{why.title}</h2>
          <p className="mt-4 leading-7 text-muted-foreground">{why.body}</p>
        </section>
        <section className="mt-16">
          <h2 className="text-3xl font-black">{name} to GitHub FAQ</h2>
          <div className="mt-8 space-y-6">
            {faqs.map((item) => (
              <details
                key={item.id}
                id={item.id}
                className="scroll-mt-8 border-b border-border pb-5"
              >
                <summary className="cursor-pointer font-bold">{item.question}</summary>
                <p
                  id={`${item.id}-answer`}
                  className="mt-3 max-w-2xl leading-7 text-muted-foreground"
                >
                  {item.answer}
                </p>
              </details>
            ))}
          </div>
        </section>
        <nav aria-label="Other platforms" className="mt-12 text-sm leading-7 text-muted-foreground">
          <p>SolveBase also saves solutions from:</p>
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-2">
            {related.map((guide) => (
              <li key={guide.path}>
                <a href={guide.path} className="font-semibold underline underline-offset-4">
                  {guide.name} to GitHub
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <p className="mt-6 text-sm leading-7 text-muted-foreground">
          See the{" "}
          <a href="/faq" className="font-semibold underline underline-offset-4">
            full SolveBase FAQ
          </a>{" "}
          for public repository requirements, privacy, and GitHub access.
        </p>
      </article>
    </main>
  );
}
