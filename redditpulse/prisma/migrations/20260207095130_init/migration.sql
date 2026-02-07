-- CreateEnum
CREATE TYPE "Plan" AS ENUM ('FREE', 'CREATOR', 'AGENCY', 'ENTERPRISE');

-- CreateEnum
CREATE TYPE "RemovalType" AS ENUM ('MOD', 'AUTOMOD', 'ADMIN', 'SPAM_FILTER', 'USER_DELETED', 'UNKNOWN');

-- CreateEnum
CREATE TYPE "AlertType" AS ENUM ('REMOVAL', 'SHADOWBAN', 'KARMA_DROP', 'SUBREDDIT_CHANGE', 'ACCOUNT_SUSPENDED', 'BAN_WAVE', 'HEALTH_WARNING');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "passwordHash" TEXT,
    "name" TEXT,
    "image" TEXT,
    "plan" "Plan" NOT NULL DEFAULT 'FREE',
    "cryptoCustomerId" TEXT,
    "cryptoSubscriptionId" TEXT,
    "planExpiresAt" TIMESTAMP(3),
    "telegramChatId" BIGINT,
    "discordWebhookUrl" TEXT,
    "emailAlerts" BOOLEAN NOT NULL DEFAULT true,
    "apiKey" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RedditAccount" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "redditUserId" TEXT,
    "isOAuthConnected" BOOLEAN NOT NULL DEFAULT false,
    "oauthAccessToken" TEXT,
    "oauthRefreshToken" TEXT,
    "accountCreatedAt" TIMESTAMP(3),
    "isShadowbanned" BOOLEAN NOT NULL DEFAULT false,
    "isSuspended" BOOLEAN NOT NULL DEFAULT false,
    "healthScore" INTEGER NOT NULL DEFAULT 100,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RedditAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "KarmaSnapshot" (
    "id" BIGSERIAL NOT NULL,
    "redditAccountId" TEXT NOT NULL,
    "linkKarma" INTEGER NOT NULL,
    "commentKarma" INTEGER NOT NULL,
    "totalKarma" INTEGER NOT NULL,
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "KarmaSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Post" (
    "id" TEXT NOT NULL,
    "redditAccountId" TEXT NOT NULL,
    "redditPostId" TEXT NOT NULL,
    "subreddit" TEXT NOT NULL,
    "title" TEXT,
    "url" TEXT,
    "isNsfw" BOOLEAN NOT NULL DEFAULT false,
    "redgifsId" TEXT,
    "postedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Post_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PostScore" (
    "id" BIGSERIAL NOT NULL,
    "postId" TEXT NOT NULL,
    "score" INTEGER NOT NULL,
    "upvoteRatio" DOUBLE PRECISION,
    "numComments" INTEGER,
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PostScore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RedgifsSnapshot" (
    "id" BIGSERIAL NOT NULL,
    "postId" TEXT NOT NULL,
    "redgifsId" TEXT NOT NULL,
    "views" INTEGER NOT NULL,
    "likes" INTEGER NOT NULL,
    "tags" TEXT[],
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RedgifsSnapshot_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PostRemoval" (
    "id" TEXT NOT NULL,
    "postId" TEXT NOT NULL,
    "removalType" "RemovalType" NOT NULL,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "details" JSONB,
    "notified" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "PostRemoval_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Subreddit" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "displayName" TEXT,
    "subscribers" INTEGER,
    "activeUsers" INTEGER,
    "isNsfw" BOOLEAN NOT NULL DEFAULT false,
    "description" TEXT,
    "rules" JSONB,
    "postingRequirements" JSONB,
    "modStrictnessScore" DOUBLE PRECISION,
    "avgRemovalRate" DOUBLE PRECISION,
    "bestPostingHours" JSONB,
    "avgPostScore" DOUBLE PRECISION,
    "postsPerDay" DOUBLE PRECISION,
    "sidebarText" TEXT,
    "sidebarHash" TEXT,
    "lastSyncedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Subreddit_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SubredditStats" (
    "id" BIGSERIAL NOT NULL,
    "subredditId" TEXT NOT NULL,
    "subscribers" INTEGER,
    "activeUsers" INTEGER,
    "avgPostScore" DOUBLE PRECISION,
    "removalRate" DOUBLE PRECISION,
    "postsPerDay" DOUBLE PRECISION,
    "snapshotAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SubredditStats_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Alert" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "AlertType" NOT NULL,
    "title" TEXT NOT NULL,
    "body" TEXT,
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "sentEmail" BOOLEAN NOT NULL DEFAULT false,
    "sentTelegram" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Alert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApiUsage" (
    "id" BIGSERIAL NOT NULL,
    "userId" TEXT NOT NULL,
    "action" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 1,
    "date" DATE NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApiUsage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AccountScan" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "username" TEXT NOT NULL,
    "scanData" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AccountScan_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "User_apiKey_key" ON "User"("apiKey");

-- CreateIndex
CREATE INDEX "RedditAccount_username_idx" ON "RedditAccount"("username");

-- CreateIndex
CREATE UNIQUE INDEX "RedditAccount_userId_username_key" ON "RedditAccount"("userId", "username");

-- CreateIndex
CREATE INDEX "KarmaSnapshot_redditAccountId_snapshotAt_idx" ON "KarmaSnapshot"("redditAccountId", "snapshotAt" DESC);

-- CreateIndex
CREATE UNIQUE INDEX "Post_redditPostId_key" ON "Post"("redditPostId");

-- CreateIndex
CREATE INDEX "Post_subreddit_idx" ON "Post"("subreddit");

-- CreateIndex
CREATE INDEX "Post_redditAccountId_postedAt_idx" ON "Post"("redditAccountId", "postedAt" DESC);

-- CreateIndex
CREATE INDEX "PostScore_postId_snapshotAt_idx" ON "PostScore"("postId", "snapshotAt" DESC);

-- CreateIndex
CREATE INDEX "RedgifsSnapshot_postId_snapshotAt_idx" ON "RedgifsSnapshot"("postId", "snapshotAt" DESC);

-- CreateIndex
CREATE INDEX "RedgifsSnapshot_redgifsId_idx" ON "RedgifsSnapshot"("redgifsId");

-- CreateIndex
CREATE UNIQUE INDEX "Subreddit_name_key" ON "Subreddit"("name");

-- CreateIndex
CREATE INDEX "Subreddit_isNsfw_idx" ON "Subreddit"("isNsfw");

-- CreateIndex
CREATE INDEX "Subreddit_subscribers_idx" ON "Subreddit"("subscribers" DESC);

-- CreateIndex
CREATE INDEX "SubredditStats_subredditId_snapshotAt_idx" ON "SubredditStats"("subredditId", "snapshotAt" DESC);

-- CreateIndex
CREATE INDEX "Alert_userId_createdAt_idx" ON "Alert"("userId", "createdAt" DESC);

-- CreateIndex
CREATE INDEX "Alert_userId_isRead_idx" ON "Alert"("userId", "isRead");

-- CreateIndex
CREATE UNIQUE INDEX "ApiUsage_userId_action_date_key" ON "ApiUsage"("userId", "action", "date");

-- CreateIndex
CREATE INDEX "AccountScan_username_createdAt_idx" ON "AccountScan"("username", "createdAt" DESC);

-- AddForeignKey
ALTER TABLE "RedditAccount" ADD CONSTRAINT "RedditAccount_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "KarmaSnapshot" ADD CONSTRAINT "KarmaSnapshot_redditAccountId_fkey" FOREIGN KEY ("redditAccountId") REFERENCES "RedditAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Post" ADD CONSTRAINT "Post_redditAccountId_fkey" FOREIGN KEY ("redditAccountId") REFERENCES "RedditAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostScore" ADD CONSTRAINT "PostScore_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RedgifsSnapshot" ADD CONSTRAINT "RedgifsSnapshot_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PostRemoval" ADD CONSTRAINT "PostRemoval_postId_fkey" FOREIGN KEY ("postId") REFERENCES "Post"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SubredditStats" ADD CONSTRAINT "SubredditStats_subredditId_fkey" FOREIGN KEY ("subredditId") REFERENCES "Subreddit"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Alert" ADD CONSTRAINT "Alert_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ApiUsage" ADD CONSTRAINT "ApiUsage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AccountScan" ADD CONSTRAINT "AccountScan_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
