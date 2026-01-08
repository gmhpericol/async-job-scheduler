import { JobRepository } from "../../infrastructure/repositories/JobRepository";
import { Job } from "../../domain/job/Job";
import { randomUUID } from "crypto";

interface CreateJobInput {
  jobKey: string;
  type: string;
  payload: unknown;
  maxAttempts: number;
}

export class JobService {
  constructor(private readonly jobRepository: JobRepository) {}

  async createJob(input: CreateJobInput): Promise<Job> {
    // 1️⃣ Idempotency check
    const existing = await this.jobRepository.findByJobKey(input.jobKey);
    if (existing) {
      return existing;
    }

    // 2️⃣ Create new Job aggregate
    const job = new Job({
      id: randomUUID(),
      jobKey: input.jobKey,
      type: input.type,
      payload: input.payload,
      maxAttempts: input.maxAttempts,
      nextRunAt: new Date(),
    });

    // 3️⃣ Persist
    await this.jobRepository.save(job);

    return job;
  }
}
