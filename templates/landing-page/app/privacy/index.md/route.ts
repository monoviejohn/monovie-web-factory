import { mirrorHeaders, privacyMarkdown } from "@/lib/ai-content";

export const dynamic = "force-static";

export function GET() {
  return new Response(privacyMarkdown(), { headers: mirrorHeaders("/privacy") });
}
