import { createFileRoute } from "@tanstack/react-router";
import { ExternalLink } from "lucide-react";
import { PageTitle, Panel } from "@/components/AppShell";
import { PHASES } from "@/lib/seed";
import { RESOURCES, RESOURCE_TYPES } from "@/lib/resources";

const T = "Resources — Humanoid Build Tracker";
const D = "Robotics links for each build phase: parts, designs, software, guides and community.";

export const Route = createFileRoute("/resources")({
  head: () => ({
    meta: [
      { title: T }, { name: "description", content: D },
      { property: "og:title", content: T }, { property: "og:description", content: D },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Resources,
});

function Resources() {
  return (
    <>
      <PageTitle kicker={`${RESOURCES.length} links`} title="Resources by phase" />
      <div className="grid gap-4">
        {PHASES.map((name, i) => {
          const list = RESOURCES.filter((r) => r.phase === i + 1);
          if (!list.length) return null;
          return (
            <Panel key={name}>
              <p className="font-mono text-xs text-primary">PHASE 0{i + 1}</p>
              <h2 className="mb-3 text-lg font-semibold">{name}</h2>
              <div className="grid gap-4 md:grid-cols-2">
                {RESOURCE_TYPES.map((type) => {
                  const items = list.filter((r) => r.type === type);
                  if (!items.length) return null;
                  return (
                    <section key={type}>
                      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{type}</h3>
                      <ul className="grid gap-2">
                        {items.map((r) => (
                          <li key={r.url}>
                            <a href={r.url} target="_blank" rel="noopener noreferrer" className="grid min-h-11 grid-cols-[minmax(0,1fr)_auto] gap-2 rounded-md border p-3 hover:bg-muted">
                              <span className="min-w-0">
                                <span className="block font-medium">{r.name}</span>
                                <span className="block text-sm text-muted-foreground">{r.why}</span>
                              </span>
                              <ExternalLink className="size-4 shrink-0 text-muted-foreground" aria-hidden />
                            </a>
                          </li>
                        ))}
                      </ul>
                    </section>
                  );
                })}
              </div>
            </Panel>
          );
        })}
      </div>
    </>
  );
}
