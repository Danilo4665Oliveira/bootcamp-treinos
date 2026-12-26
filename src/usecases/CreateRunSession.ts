import { RunType } from "../generated/prisma/enums.js";
import { prisma } from "../lib/db.js";
import {
  RunCycleConfig,
  RunRoute,
  RunSessionDto,
  RunTimeInZoneMs,
  toRunSessionDto,
} from "../lib/run-session.js";

interface InputDto {
  userId: string;
  type: RunType;
  startedAt: string;
  endedAt: string;
  totalElapsedMs: number;
  completed: boolean;
  distanceKm?: number;
  cycleConfig?: RunCycleConfig;
  completedCycles?: number;
  heartRate?: {
    avgBpm: number;
    maxBpm: number;
    timeInZoneMs: RunTimeInZoneMs;
  };
  gps?: {
    distanceKm: number;
    avgPaceSecPerKm: number | null;
    route?: RunRoute;
  };
}

type OutputDto = RunSessionDto;

export class CreateRunSession {
  async execute(dto: InputDto): Promise<OutputDto> {
    const run = await prisma.runSession.create({
      data: {
        userId: dto.userId,
        type: dto.type,
        startedAt: new Date(dto.startedAt),
        endedAt: new Date(dto.endedAt),
        totalElapsedMs: dto.totalElapsedMs,
        completed: dto.completed,
        distanceKm: dto.distanceKm,
        cycleConfig: dto.cycleConfig ? { ...dto.cycleConfig } : undefined,
        completedCycles: dto.completedCycles,
        avgBpm: dto.heartRate?.avgBpm,
        maxBpm: dto.heartRate?.maxBpm,
        hrTimeInZoneMs: dto.heartRate
          ? { ...dto.heartRate.timeInZoneMs }
          : undefined,
        gpsDistanceKm: dto.gps?.distanceKm,
        gpsAvgPaceSecPerKm: dto.gps?.avgPaceSecPerKm,
        gpsRoute: dto.gps?.route,
      },
    });

    return toRunSessionDto(run, { includeRoute: true });
  }
}
