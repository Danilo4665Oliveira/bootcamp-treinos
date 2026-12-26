import { prisma } from "../lib/db.js";

interface InputDto {
  userId: string;
  age: number | null;
  maxHr: number | null;
  restingHr: number | null;
}

interface OutputDto {
  age: number | null;
  maxHr: number | null;
  restingHr: number | null;
}

export class UpsertHeartRateProfile {
  async execute(dto: InputDto): Promise<OutputDto> {
    const data = {
      age: dto.age,
      maxHr: dto.maxHr,
      restingHr: dto.restingHr,
    };
    const profile = await prisma.heartRateProfile.upsert({
      where: { userId: dto.userId },
      create: { userId: dto.userId, ...data },
      update: data,
    });

    return {
      age: profile.age,
      maxHr: profile.maxHr,
      restingHr: profile.restingHr,
    };
  }
}
