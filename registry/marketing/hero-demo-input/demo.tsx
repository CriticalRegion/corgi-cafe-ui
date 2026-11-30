import { GitPullRequestIcon, MailIcon } from "lucide-react";
import { HeroDemoInput } from "@/registry/marketing/hero-demo-input";
import type { Demo } from "@/registry/types";

const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));
const REPO = /^(?:https?:\/\/)?(?:www\.)?github\.com\/[\w.-]+\/[\w.-]+\/?$/i;

function ReleaseDraft({ repo }: { repo: string }) {
  const name = repo.replace(/^(?:https?:\/\/)?(?:www\.)?github\.com\//i, "").replace(/\/$/, "");
  return (
    <article className="overflow-hidden rounded-xl border border-border bg-card shadow-raised">
      <header className="flex items-center justify-between gap-3 border-b border-border px-5 py-3 text-sm">
        <span className="flex items-center gap-2 font-medium">
          <MailIcon className="size-4 text-muted-foreground" aria-hidden="true" />
          Draft · {name} v4.2.0
        </span>
        <span className="text-xs text-muted-foreground">From 23 merged PRs · 1.8s</span>
      </header>
      <div className="space-y-4 px-5 py-4 text-sm">
        <p className="font-display text-lg font-semibold">Faster cold starts and a calmer config file</p>
        <section>
          <h3 className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">New</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Route handlers boot 38% faster on serverless runtimes.</li>
            <li>
              <code className="rounded bg-muted px-1 font-mono text-xs">defineConfig()</code> now type-checks plugin options.
            </li>
          </ul>
        </section>
        <section>
          <h3 className="mb-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">Fixed</h3>
          <ul className="list-disc space-y-1 pl-5">
            <li>Hot reload no longer drops CSS modules on Windows.</li>
          </ul>
        </section>
        <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
          <GitPullRequestIcon className="size-3.5" aria-hidden="true" />
          Thanks to 9 contributors, including @mirela-v and @tomasibarra.
        </p>
      </div>
    </article>
  );
}

const run = async (value: string) => {
  await wait(1400);
  if (/private/i.test(value)) throw new Error("That repo is private. Install the GitHub app to draft from private repos.");
  return <ReleaseDraft repo={value} />;
};

const props = {
  eyebrow: "Shiplog for GitHub",
  title: "Paste a repo. Get the release email.",
  description:
    "Shiplog reads your merged pull requests since the last tag and writes the changelog, the email and the tweet in your team's voice.",
  inputLabel: "GitHub repository URL",
  placeholder: "github.com/owner/repo",
  submitLabel: "Draft release",
  examples: ["github.com/vitejs/vite", "github.com/acme/private-api"],
  validate: (v: string) => (REPO.test(v) ? null : "Use a GitHub repository URL, like github.com/vitejs/vite."),
  footnote: "No sign-up. Public repos only. We read titles and labels, never your code.",
  onRun: run,
};

export const demos: Demo[] = [
  {
    name: "Result on load",
    description: "autoRun runs the default value once so the page opens on a finished example.",
    layout: "full",
    render: () => <HeroDemoInput {...props} defaultValue="github.com/vitejs/vite" autoRun />,
  },
  {
    name: "Idle",
    description: "Type a repo or click an example. Try the private one for the error state, or a bad URL for validation.",
    layout: "full",
    render: () => <HeroDemoInput {...props} />,
  },
  {
    name: "Validation error",
    description: "Invalid input sets aria-invalid and a described-by message.",
    layout: "full",
    render: () => <HeroDemoInput {...props} defaultValue="vite" autoRun />,
  },
];
