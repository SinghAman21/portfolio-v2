import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getClientIp, hashIp } from "@/lib/ip";
import {
  isReactionType,
  normalizeCounts,
  type ReactionType,
} from "@/lib/reactions";

type StatsRow = {
  reaction_counts: Record<string, number> | null;
  view_count: number;
};

// GET /api/reactions?slug=my-post
// Returns aggregate counts + which reactions THIS visitor has already given.
export async function GET(req: NextRequest) {
  const slug = req.nextUrl.searchParams.get("slug");
  if (!slug) {
    return NextResponse.json({ error: "slug required" }, { status: 400 });
  }

  try {
    const sql = getDb();
    const ipHash = hashIp(getClientIp(req));

    const [stats, mine] = await Promise.all([
      sql<StatsRow[]>`
        select reaction_counts, view_count
        from portfolio.blog_stats
        where blog_slug = ${slug}
      `,
      sql<{ reaction_type: ReactionType }[]>`
        select reaction_type
        from portfolio.blog_reactions
        where blog_slug = ${slug} and ip_hash = ${ipHash}
      `,
    ]);

    return NextResponse.json({
      counts: normalizeCounts(stats[0]?.reaction_counts ?? null),
      viewCount: stats[0]?.view_count ?? 0,
      reacted: mine.map((r) => r.reaction_type),
    });
  } catch (err) {
    console.error("GET /api/reactions failed:", err);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}

// POST /api/reactions  { slug, reaction }
// Toggles a single reaction for this visitor (add if absent, remove if present).
export async function POST(req: NextRequest) {
  let body: { slug?: string; reaction?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid body" }, { status: 400 });
  }

  const { slug, reaction } = body;
  if (!slug || !isReactionType(reaction)) {
    return NextResponse.json(
      { error: "slug and valid reaction required" },
      { status: 400 }
    );
  }

  try {
    const sql = getDb();
    const ipHash = hashIp(getClientIp(req));

    // Is this reaction already present for this visitor?
    const existing = await sql<{ id: string }[]>`
      select id from portfolio.blog_reactions
      where blog_slug = ${slug}
        and reaction_type = ${reaction}
        and ip_hash = ${ipHash}
    `;

    let active: boolean;
    if (existing[0]) {
      await sql`
        delete from portfolio.blog_reactions
        where id = ${existing[0].id}
      `;
      active = false;
    } else {
      await sql`
        insert into portfolio.blog_reactions (blog_slug, reaction_type, ip_hash)
        values (${slug}, ${reaction}, ${ipHash})
        on conflict (blog_slug, reaction_type, ip_hash) do nothing
      `;
      active = true;
    }

    // Trigger has refreshed blog_stats; read the fresh counts back.
    const stats = await sql<Pick<StatsRow, "reaction_counts">[]>`
      select reaction_counts from portfolio.blog_stats
      where blog_slug = ${slug}
    `;

    return NextResponse.json({
      active,
      counts: normalizeCounts(stats[0]?.reaction_counts ?? null),
    });
  } catch (err) {
    console.error("POST /api/reactions failed:", err);
    return NextResponse.json({ error: "server error" }, { status: 500 });
  }
}
