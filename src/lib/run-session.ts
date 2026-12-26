import { RunSession } from "../generated/prisma/client.js";
import { RunType } from "../generated/prisma/enums.js";

export interface RunCycleConfig {
  cycles: number;
  runSeconds: number;
  walkSeconds: number;
  warmupSeconds: number;
  cooldownSeconds: number;
}

export type RunTimeInZoneMs = Record<0 | 1 | 2 | 3 | 4 | 5, number>;

export type RunRoute = [number, number][][];

export interface RunSessionDto {
  id: string;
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

export function toRunSessionDto(
  run: RunSession,
  { includeRoute }: { includeRoute: boolean }
): RunSessionDto {
  return {
    id: run.id,
    type: run.type,
    startedAt: run.startedAt.toISOString(),
    endedAt: run.endedAt.toISOString(),
    totalElapsedMs: run.totalElapsedMs,
    completed: run.completed,
    distanceKm: run.distanceKm ?? undefined,
    cycleConfig: (run.cycleConfig as RunCycleConfig | null) ?? undefined,
    completedCycles: run.completedCycles ?? undefined,
    heartRate:
      run.avgBpm !== null && run.maxBpm !== null && run.hrTimeInZoneMs !== null
        ? {
            avgBpm: run.avgBpm,
            maxBpm: run.maxBpm,
            timeInZoneMs: run.hrTimeInZoneMs as unknown as RunTimeInZoneMs,
          }
        : undefined,
    gps:
      run.gpsDistanceKm !== null
        ? {
            distanceKm: run.gpsDistanceKm,
            avgPaceSecPerKm: run.gpsAvgPaceSecPerKm,
            route:
              includeRoute && run.gpsRoute !== null
                ? (run.gpsRoute as unknown as RunRoute)
                : undefined,
          }
        : undefined,
  };
}
