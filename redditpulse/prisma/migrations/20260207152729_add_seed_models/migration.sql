-- AlterTable
ALTER TABLE "Subreddit" ADD COLUMN     "isGatedOrDead" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "lowestPostScore" INTEGER,
ADD COLUMN     "modActivityPattern" TEXT,
ADD COLUMN     "modStrictness" TEXT,
ADD COLUMN     "noMen" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "originalContentOnly" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "peakHour1" INTEGER,
ADD COLUMN     "peakHour2" INTEGER,
ADD COLUMN     "removalRate" INTEGER,
ADD COLUMN     "rulesCount" INTEGER,
ADD COLUMN     "saturation" TEXT,
ADD COLUMN     "selfPromoFriendly" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "selling" INTEGER,
ADD COLUMN     "status" TEXT,
ADD COLUMN     "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "title" TEXT,
ADD COLUMN     "topPostScore" INTEGER,
ADD COLUMN     "uniquePosters30d" INTEGER,
ADD COLUMN     "verification" INTEGER,
ADD COLUMN     "verificationRequired" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "watermark" INTEGER;

-- CreateTable
CREATE TABLE "SubredditRule" (
    "id" TEXT NOT NULL,
    "subredditId" TEXT NOT NULL,
    "source" TEXT,
    "rulesCount" INTEGER,
    "hasPostRequirements" BOOLEAN NOT NULL DEFAULT false,
    "descriptionSnippet" TEXT,
    "rawScores" JSONB,
    "parsed" JSONB,
    "fetchedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubredditRule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Moderator" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "isBot" BOOLEAN NOT NULL DEFAULT false,
    "isCqsBot" BOOLEAN NOT NULL DEFAULT false,
    "subredditCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Moderator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubredditModerator" (
    "id" TEXT NOT NULL,
    "subredditId" TEXT NOT NULL,
    "moderatorId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubredditModerator_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ContentItem" (
    "id" TEXT NOT NULL,
    "url" TEXT NOT NULL,
    "account" TEXT NOT NULL,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "contentFocus" TEXT,
    "views" INTEGER NOT NULL DEFAULT 0,
    "likes" INTEGER NOT NULL DEFAULT 0,
    "duration" DOUBLE PRECISION,
    "width" INTEGER,
    "height" INTEGER,
    "thumbnail" TEXT,
    "poster" TEXT,
    "hdUrl" TEXT,
    "sdUrl" TEXT,
    "hasAudio" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "publishedAt" TIMESTAMP(3),

    CONSTRAINT "ContentItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TitleTemplate" (
    "id" TEXT NOT NULL,
    "subredditId" TEXT NOT NULL,
    "avgTopScore" INTEGER,
    "avgTitleLength" INTEGER,
    "focus" TEXT,
    "patterns" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "templates" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "topTitles" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "TitleTemplate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ClickSnapshot" (
    "id" TEXT NOT NULL,
    "snapshotDate" DATE NOT NULL,
    "linkId" TEXT NOT NULL,
    "path" TEXT NOT NULL,
    "name" TEXT,
    "clicks" INTEGER NOT NULL DEFAULT 0,
    "uniqueClicks" INTEGER NOT NULL DEFAULT 0,
    "type" TEXT,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "subLinks" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ClickSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountSubreddit" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "subredditId" TEXT NOT NULL,
    "color" TEXT,
    "status" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AccountSubreddit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SubredditRule_subredditId_idx" ON "SubredditRule"("subredditId");

-- CreateIndex
CREATE UNIQUE INDEX "SubredditRule_subredditId_key" ON "SubredditRule"("subredditId");

-- CreateIndex
CREATE UNIQUE INDEX "Moderator_username_key" ON "Moderator"("username");

-- CreateIndex
CREATE INDEX "Moderator_isBot_idx" ON "Moderator"("isBot");

-- CreateIndex
CREATE INDEX "Moderator_username_idx" ON "Moderator"("username");

-- CreateIndex
CREATE INDEX "SubredditModerator_subredditId_idx" ON "SubredditModerator"("subredditId");

-- CreateIndex
CREATE INDEX "SubredditModerator_moderatorId_idx" ON "SubredditModerator"("moderatorId");

-- CreateIndex
CREATE UNIQUE INDEX "SubredditModerator_subredditId_moderatorId_key" ON "SubredditModerator"("subredditId", "moderatorId");

-- CreateIndex
CREATE INDEX "ContentItem_account_idx" ON "ContentItem"("account");

-- CreateIndex
CREATE INDEX "ContentItem_views_idx" ON "ContentItem"("views" DESC);

-- CreateIndex
CREATE INDEX "TitleTemplate_subredditId_idx" ON "TitleTemplate"("subredditId");

-- CreateIndex
CREATE UNIQUE INDEX "TitleTemplate_subredditId_key" ON "TitleTemplate"("subredditId");

-- CreateIndex
CREATE INDEX "ClickSnapshot_snapshotDate_idx" ON "ClickSnapshot"("snapshotDate");

-- CreateIndex
CREATE INDEX "ClickSnapshot_path_idx" ON "ClickSnapshot"("path");

-- CreateIndex
CREATE UNIQUE INDEX "ClickSnapshot_snapshotDate_linkId_key" ON "ClickSnapshot"("snapshotDate", "linkId");

-- CreateIndex
CREATE INDEX "AccountSubreddit_username_idx" ON "AccountSubreddit"("username");

-- CreateIndex
CREATE INDEX "AccountSubreddit_subredditId_idx" ON "AccountSubreddit"("subredditId");

-- CreateIndex
CREATE UNIQUE INDEX "AccountSubreddit_username_subredditId_key" ON "AccountSubreddit"("username", "subredditId");

-- CreateIndex
CREATE INDEX "Subreddit_status_idx" ON "Subreddit"("status");

-- AddForeignKey
ALTER TABLE "SubredditRule" ADD CONSTRAINT "SubredditRule_subredditId_fkey" FOREIGN KEY ("subredditId") REFERENCES "Subreddit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubredditModerator" ADD CONSTRAINT "SubredditModerator_subredditId_fkey" FOREIGN KEY ("subredditId") REFERENCES "Subreddit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubredditModerator" ADD CONSTRAINT "SubredditModerator_moderatorId_fkey" FOREIGN KEY ("moderatorId") REFERENCES "Moderator"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "TitleTemplate" ADD CONSTRAINT "TitleTemplate_subredditId_fkey" FOREIGN KEY ("subredditId") REFERENCES "Subreddit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccountSubreddit" ADD CONSTRAINT "AccountSubreddit_subredditId_fkey" FOREIGN KEY ("subredditId") REFERENCES "Subreddit"("id") ON DELETE CASCADE ON UPDATE CASCADE;
