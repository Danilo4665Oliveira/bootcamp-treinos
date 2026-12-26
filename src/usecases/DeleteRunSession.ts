import { NotFoundError } from "../errors/index.js";
import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  runSessionId: string;
}

export class DeleteRunSession {
  async execute(dto: InputDto): Promise<void> {
    const { count } = await prisma.runSession.deleteMany({
      where: { id: dto.runSessionId, userId: dto.userId },
    });

    if (count === 0) {
      throw new NotFoundError("Run session not found");
    }
  }
}
