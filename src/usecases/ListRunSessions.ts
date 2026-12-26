import { prisma } from "../lib/db.js";
import { RunSessionDto, toRunSessionDto } from "../lib/run-session.js";

interface InputDto {
  userId: string;
}

type OutputDto = RunSessionDto;

export class ListRunSessions {
  async execute(dto: InputDto): Promise<OutputDto[]> {
    const runs = await prisma.runSession.findMany({
      where: { userId: dto.userId },
      omit: { gpsRoute: true },
      orderBy: { startedAt: "desc" },
    });

    return runs.map((run) =>
      toRunSessionDto({ ...run, gpsRoute: null }, { includeRoute: false })
    );
  }
}
