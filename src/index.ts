import { PrismaJobRepository } from "./infrastructure/repositories/PrismaJobRepository";
import { JobService } from "./application/services/JobService";
import { JobExecutor } from "./worker/JobExecutor";
import { Worker } from "./worker/Worker";

const repository = new PrismaJobRepository();
const jobService = new JobService(repository);
const executor = new JobExecutor();

const worker = new Worker(jobService, executor);
worker.start();
