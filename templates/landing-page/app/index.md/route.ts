import { homeMarkdown, mirrorHeaders } from "@/lib/ai-content";

export const dynamic = "force-static";

// Markdown mirror of "/" at /index.md. Recommended (not required) for agent
// readiness: add one <route>/index.md mirror per public route.
export function GET() {
  return new Response(homeMarkdown(), { headers: mirrorHeaders("/") });
}
