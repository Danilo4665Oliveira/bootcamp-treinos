-- CreateEnum
CREATE TYPE "RunType" AS ENUM ('distance', 'cycles');

-- CreateTable
CREATE TABLE "RunSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "type" "RunType" NOT NULL,
    "startedAt" TIMESTAMPTZ NOT NULL,
    "endedAt" TIMESTAMPTZ NOT NULL,
    "totalElapsedMs" INTEGER NOT NULL,
    "completed" BOOLEAN NOT NULL,
    "distanceKm" DOUBLE PRECISION,
    "cycleConfig" JSONB,
    "completedCycles" INTEGER,
    "avgBpm" INTEGER,
    "maxBpm" INTEGER,
    "hrTimeInZoneMs" JSONB,
    "gpsDistanceKm" DOUBLE PRECISION,
    "gpsAvgPaceSecPerKm" DOUBLE PRECISION,
    "gpsRoute" JSONB,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "RunSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "HeartRateProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "age" INTEGER,
    "maxHr" INTEGER,
    "restingHr" INTEGER,
    "createdAt" TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMPTZ NOT NULL,

    CONSTRAINT "HeartRateProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "RunSession_userId_startedAt_idx" ON "RunSession"("userId", "startedAt");

-- CreateIndex
CREATE UNIQUE INDEX "HeartRateProfile_userId_key" ON "HeartRateProfile"("userId");

-- AddForeignKey
ALTER TABLE "RunSession" ADD CONSTRAINT "RunSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "HeartRateProfile" ADD CONSTRAINT "HeartRateProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
