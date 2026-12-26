import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
}

interface OutputDto {
  age: number | null;
  maxHr: number | null;
  restingHr: number | null;
}

export class GetHeartRateProfile {
  async execute(dto: InputDto): Promise<OutputDto> {
    const profile = await prisma.heartRateProfile.findUnique({
      where: { userId: dto.userId },
    });

    return {
      age: profile?.age ?? null,
      maxHr: profile?.maxHr ?? null,
      restingHr: profile?.restingHr ?? null,
    };
  }
}
