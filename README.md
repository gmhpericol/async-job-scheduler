Async Job Scheduler (Node.js / TypeScript)

A lightweight, single-process asynchronous job scheduler designed as a backend showcase project.
The focus is correct design, clear domain modeling, and explicit orchestration, not feature count.

This project demonstrates how to build a reliable async job system without external queues (Kafka, RabbitMQ), using only PostgreSQL and a background worker.

✨ Key Features

Async job execution with internal worker

 - Explicit job lifecycle (state machine)

 - Idempotent job creation (jobKey)

 - Retry with exponential backoff

 - DEAD job handling after max retries

 - Persistent execution history (audit trail)

 - Deterministic, testable design

 - Single-process, DB-backed (no message broker)

🎯 Non-Goals (Important)

This project intentionally does NOT:

 - implement a distributed queue

 - use Kafka / RabbitMQ / SQS

 - provide a full UI

 - optimize for horizontal scaling

 - auto-retry implicitly inside the worker

The goal is clarity and correctness, not production scale.

🧠 Conceptual Overview
High-level architecture
External Code / Controllers
          ↓
     JobService (Application API)
          ↓
     JobRepository (Persistence)
          ↓
       PostgreSQL
          ↑
        Worker (Background)


 - JobService is the public API of the scheduler

 - Worker runs autonomously in the background

 - Clients never talk to the worker directly

🔁 Job Lifecycle

Jobs follow a strict state machine:

PENDING
  ↓
RUNNING
  ↓
COMPLETED
  ↓
FAILED ──→ retry ──→ PENDING
            ↓
          DEAD

States
State	        Meaning
PENDING	        Waiting to be executed
RUNNING	        Currently executing
COMPLETED	    Finished successfully
FAILED	        Execution failed
DEAD	        Max retries exceeded

State transitions are validated in the domain layer.

🔐 Idempotency

Jobs are created with a jobKey.

jobKey = "send-email:user:123"


If a job with the same jobKey already exists:

 - no duplicate job is created

 - the existing job is returned

This guarantees safe retries from controllers or services.

🔁 Retry & Backoff

 - Retry is explicit, not automatic

 - Retry decision is split by responsibility:

Domain

 - decides if a job can retry (attempt < maxAttempts)

Application

 - decides when to retry (backoff calculation)

Backoff Policy
delay = baseMs * 2^(attempt - 1)


Example:

 - attempt 1 → 1s

 - attempt 2 → 2s

 - attempt 3 → 4s

⚙️ Worker Design

The worker is intentionally simple:

 - polls the database at a fixed interval

 - processes one job per tick

 - guarded by an in-process lock

 - no concurrency, no threads

poll → startNextJob → execute → complete / fail → scheduleRetry


If the process crashes:

 - jobs remain in the database

 - execution resumes on restart

🧪 Testing Strategy

The project uses Vitest and follows a layered testing approach.

What is tested
Layer	        Tested	  How
Domain	        ✅	    Pure unit tests
Application	    ✅	    Repository mocked
Worker	        ✅	    Orchestration tests
Prisma / DB	    ❌	    Out of scope

Why

 - Domain tests validate state machine & invariants

 - Service tests validate use-case orchestration

 - Worker tests validate control flow, not timers

No E2E or DB tests by design.

🗂️ Project Structure
src/
  domain/
    job/
      Job.ts
      JobStatus.ts
      JobExecution.ts

  application/
    JobRepository.ts
    services/
      JobService.ts
    policies/
      BackoffPolicy.ts

  infrastructure/
    prismaClient.ts
    repositories/
      PrismaJobRepository.ts

  worker/
    Worker.ts
    JobExecutor.ts

  index.ts


Each layer has a single responsibility and clear dependencies.

🚀 Running the Project
Prerequisites

 - Node.js

 - PostgreSQL

 - npm

Install dependencies
npm install

Run migrations
npx prisma migrate dev

Run tests
npm test

Start worker
npm run start


(The worker starts automatically from index.ts.)

🔌 How This Scheduler Is Used

This scheduler is designed to be used internally by other backend code.

Example:

await jobService.createJob({
  jobKey: `send-welcome-email:${user.id}`,
  type: "SEND_EMAIL",
  payload: { userId: user.id },
  maxAttempts: 3,
});


The caller:

    does not wait for execution

    does not handle retries

    does not interact with the worker

📈 Scaling Notes (Out of Scope)

This implementation is single-process by design.

To scale:

    add DB-level locking

    run multiple workers

    or replace repository with a real queue

These trade-offs are intentionally left out to keep the design clear.

🧠 Why This Project Exists

This project exists to demonstrate:

    async orchestration

    state machines

    idempotency

    retry semantics

    clean layering

    testable backend design

It is designed as a mid–senior backend showcase, not a production queue.

🧩 Possible Extensions

    Express HTTP endpoints (/jobs)

    Admin retry endpoint

    DB-level locking for multi-worker

    Metrics / observability

    Move scheduler into its own service

📌 Summary

This project shows how to build a correct, explicit, and testable async job scheduler using only Node.js, TypeScript, and PostgreSQL — without hiding complexity behind external queues.