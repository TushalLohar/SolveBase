import { createFileRoute } from "@tanstack/react-router";
import { PlatformGuide } from "../components/PlatformGuide";
import { CSES_FAQS } from "../lib/answers";
import { breadcrumbSchema, seoHead } from "../lib/seo";

const PATH = "/cses-to-github";

export const Route = createFileRoute("/cses-to-github")({
  head: () =>
    seoHead({
      path: PATH,
      title: "Save CSES Problem Set Solutions to GitHub Automatically | SolveBase",
      description:
        "Automatically save accepted CSES Problem Set solutions to GitHub, organized by section such as Sorting and Searching or Dynamic Programming. Free Chrome extension.",
      schemas: [breadcrumbSchema("CSES to GitHub", PATH)],
      faqs: CSES_FAQS,
    }),
  component: () => (
    <PlatformGuide
      path={PATH}
      name="CSES"
      heading="Save accepted CSES solutions to GitHub, section by section."
      intro="SolveBase is a free Chrome extension that saves newly accepted CSES Problem Set solutions to a public GitHub repository. Each solution lands in a folder for its CSES section, named by task ID, and your README summary updates automatically."
      steps={[
        ["Connect GitHub", "Enable CSES, choose a public repository, and authorize GitHub."],
        [
          "Solve on CSES",
          "Stay signed in to cses.fi and submit on Problem Set task pages as usual.",
        ],
        [
          "Track your progress",
          "Accepted results are saved by section so you can see which chapters you have covered.",
        ],
      ]}
      folderExample={`cses/
├── introductory-problems/
│   └── 1068 - Weird Algorithm.cpp
├── sorting-and-searching/
│   └── 1621 - Distinct Numbers.cpp
└── dynamic-programming/
    └── 1633 - Dice Combinations.cpp`}
      why={{
        title: "Why keep CSES solutions in GitHub?",
        body: "The CSES Problem Set is a long, structured curriculum. Mirroring it in GitHub by section turns your progress through it into a record you can search, revisit before contests, and share, without copying each accepted solution by hand.",
      }}
      faqs={CSES_FAQS}
    />
  ),
});
