import { createFileRoute } from "@tanstack/react-router";
import { PlatformGuide } from "../components/PlatformGuide";
import { CODECHEF_FAQS } from "../lib/answers";
import { breadcrumbSchema, seoHead } from "../lib/seo";

const PATH = "/codechef-to-github";

export const Route = createFileRoute("/codechef-to-github")({
  head: () =>
    seoHead({
      path: PATH,
      title: "Save CodeChef Solutions to GitHub Automatically | SolveBase",
      description:
        "Automatically save accepted CodeChef practice and contest solutions to GitHub, organized by problem rating. SolveBase verifies submission ownership and updates your README.",
      schemas: [breadcrumbSchema("CodeChef to GitHub", PATH)],
      faqs: CODECHEF_FAQS,
    }),
  component: () => (
    <PlatformGuide
      path={PATH}
      name="CodeChef"
      heading="Archive accepted CodeChef solutions by rating."
      intro="SolveBase is a free Chrome extension that saves newly accepted CodeChef solutions to a public GitHub repository, grouped into rating folders. It works on practice and contest problem pages and confirms each submission belongs to your CodeChef account before committing."
      steps={[
        [
          "Connect GitHub",
          "Enable CodeChef, enter your CodeChef username, choose a public repository, and authorize GitHub.",
        ],
        [
          "Submit on CodeChef",
          "Stay signed in and submit from problem or submit pages, in practice or during contests.",
        ],
        [
          "Climb the ratings",
          "Accepted solutions are sorted into rating folders, with an Unrated folder when no rating is published.",
        ],
      ]}
      folderExample={`codechef/
├── 1200/
│   └── Chef and Strings.cpp
├── 1400/
│   └── Two Arrays.py
└── Unrated/
    └── Practice Warmup.java`}
      why={{
        title: "Why keep CodeChef solutions in GitHub?",
        body: "Rating folders show how your problem-solving range grows over time. A GitHub archive keeps every accepted CodeChef solution in one searchable place for revision before contests and as proof of practice for internships and interviews.",
      }}
      faqs={CODECHEF_FAQS}
    />
  ),
});
