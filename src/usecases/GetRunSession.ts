import { NotFoundError } from "../errors/index.js";
import { prisma } from "../lib/db.js";
import { RunSessionDto, toRunSessionDto } from "../lib/run-session.js";

interface InputDto {
  userId: string;
  runSessionId: string;
}

type OutputDto = RunSessionDto;

export class GetRunSession {
  async execute(dto: InputDto): Promise<OutputDto> {
    const run = await prisma.runSession.findUnique({
      where: { id: dto.runSessionId },
    });

    if (!run || run.userId !== dto.userId) {
      throw new NotFoundError("Run session not found");
    }

    return toRunSessionDto(run, { includeRoute: true });
  }
}
