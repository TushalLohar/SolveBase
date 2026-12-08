import { createFileRoute } from "@tanstack/react-router";
import { PlatformGuide } from "../components/PlatformGuide";
import { GFG_FAQS } from "../lib/answers";
import { breadcrumbSchema, seoHead } from "../lib/seo";

const PATH = "/geeksforgeeks-to-github";

export const Route = createFileRoute("/geeksforgeeks-to-github")({
  head: () =>
    seoHead({
      path: PATH,
      title: "Save GeeksforGeeks (GFG) Solutions to GitHub Automatically | SolveBase",
      description:
        "Automatically save accepted GeeksforGeeks practice solutions to GitHub, organized by difficulty from School to Hard. Free Chrome extension that updates your README.",
      schemas: [breadcrumbSchema("GeeksforGeeks to GitHub", PATH)],
      faqs: GFG_FAQS,
    }),
  component: () => (
    <PlatformGuide
      path={PATH}
      name="GeeksforGeeks"
      heading="Save accepted GeeksforGeeks solutions to GitHub automatically."
      intro="SolveBase is a free Chrome extension that saves newly accepted GeeksforGeeks (GFG) practice solutions to a public GitHub repository, grouped by difficulty. It captures your code when you click Submit and commits it only after GeeksforGeeks shows an accepted result."
      steps={[
        [
          "Connect GitHub",
          "Enable GeeksforGeeks, enter your GFG username, choose a public repository, and authorize GitHub.",
        ],
        [
          "Submit a practice problem",
          "Stay signed in and click Submit on GeeksforGeeks practice problems as usual.",
        ],
        [
          "Build your archive",
          "Accepted solutions are saved in School, Basic, Easy, Medium, and Hard folders.",
        ],
      ]}
      folderExample={`geeksforgeeks/
├── Basic/
│   └── Reverse a String.cpp
├── Easy/
│   └── Missing Number in Array.java
└── Medium/
    └── Kadane's Algorithm.py`}
      why={{
        title: "Why keep GeeksforGeeks solutions in GitHub?",
        body: "Many students practice GeeksforGeeks problems for placement and interview preparation. Keeping each accepted solution in GitHub by difficulty gives you a revision set you can search later and a public record of steady practice.",
      }}
      faqs={GFG_FAQS}
    />
  ),
});
