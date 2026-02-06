import { NextRequest, NextResponse } from "next/server";
import { getRedditClient } from "@/lib/reddit/client";

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username");

  if (!username || username.trim().length === 0) {
    return NextResponse.json(
      { error: "Username is required" },
      { status: 400 }
    );
  }

  const cleanUsername = username.trim().replace(/^u\//, "");

  // Validate username format
  if (!/^[a-zA-Z0-9_-]{3,20}$/.test(cleanUsername)) {
    return NextResponse.json(
      { error: "Invalid Reddit username format" },
      { status: 400 }
    );
  }

  try {
    const client = getRedditClient();

    // Check if client has any apps configured
    const capacity = client.getCapacity();
    if (capacity.totalApps === 0) {
      // No Reddit apps configured — return mock data for testing
      console.log("[Shadowban API] No Reddit apps configured — using mock data");
      return NextResponse.json({
        status: "active" as const,
        username: cleanUsername,
        data: {
          name: cleanUsername,
          linkKarma: 12543,
          commentKarma: 8721,
          totalKarma: 21264,
          created: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000).toISOString(),
          isVerified: true,
          hasVerifiedEmail: true,
          isSuspended: false,
          iconUrl: null,
        },
        mock: true,
      });
    }

    const userAbout = await client.getUserAbout(cleanUsername);

    if (userAbout === null) {
      // 404 — could be shadowbanned or doesn't exist
      // Try to check if they have any public posts to differentiate
      return NextResponse.json({
        status: "shadowbanned" as const,
        username: cleanUsername,
        data: null,
      });
    }

    if (userAbout.isSuspended) {
      return NextResponse.json({
        status: "suspended" as const,
        username: cleanUsername,
        data: {
          name: userAbout.name,
          isSuspended: true,
        },
      });
    }

    // Active account
    return NextResponse.json({
      status: "active" as const,
      username: cleanUsername,
      data: {
        name: userAbout.name,
        linkKarma: userAbout.linkKarma,
        commentKarma: userAbout.commentKarma,
        totalKarma: userAbout.totalKarma,
        created: userAbout.created?.toISOString() ?? null,
        isVerified: userAbout.isVerified,
        hasVerifiedEmail: userAbout.hasVerifiedEmail,
        isSuspended: userAbout.isSuspended,
        iconUrl: userAbout.iconUrl,
      },
    });
  } catch (error) {
    console.error("[Shadowban API] Error:", error);
    return NextResponse.json(
      {
        status: "error" as const,
        error: error instanceof Error ? error.message : "Failed to check account",
      },
      { status: 500 }
    );
  }
}
