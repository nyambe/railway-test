import { ObjectId, Collection, WithId, Document } from "mongodb";
import { getDb } from "../client.js";
import type {
  Computation,
  JobResult,
  OperationType,
  JobStatus,
  ComputationStatus,
} from "@emma-legal/shared";

interface ComputationDocument {
  _id: ObjectId;
  numberA: number;
  numberB: number;
  status: ComputationStatus;
  jobs: {
    add: JobResult;
    subtract: JobResult;
    multiply: JobResult;
    divide: JobResult;
  };
  completedJobsCount: number;
  totalJobs: 4;
  createdAt: Date;
  updatedAt: Date;
}

async function getCollection(): Promise<Collection<ComputationDocument>> {
  const db = await getDb();
  return db.collection<ComputationDocument>("computations");
}

function createInitialJobResult(operation: OperationType): JobResult {
  return {
    operation,
    result: null,
    error: null,
    status: "pending",
    startedAt: null,
    completedAt: null,
  };
}

function documentToComputation(doc: WithId<ComputationDocument>): Computation {
  return {
    _id: doc._id.toHexString(),
    numberA: doc.numberA,
    numberB: doc.numberB,
    status: doc.status,
    jobs: doc.jobs,
    completedJobsCount: doc.completedJobsCount,
    totalJobs: 4,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

export async function createComputation(
  numberA: number,
  numberB: number
): Promise<{ id: string }> {
  const collection = await getCollection();
  const now = new Date();

  const document: Omit<ComputationDocument, "_id"> = {
    numberA,
    numberB,
    status: "pending",
    jobs: {
      add: createInitialJobResult("ADD"),
      subtract: createInitialJobResult("SUBTRACT"),
      multiply: createInitialJobResult("MULTIPLY"),
      divide: createInitialJobResult("DIVIDE"),
    },
    completedJobsCount: 0,
    totalJobs: 4,
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(document as ComputationDocument);
  return { id: result.insertedId.toHexString() };
}

export async function getComputation(id: string): Promise<Computation | null> {
  const collection = await getCollection();

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(id);
  } catch {
    return null;
  }

  const doc = await collection.findOne({ _id: objectId });
  if (!doc) {
    return null;
  }

  return documentToComputation(doc);
}

export async function getRecentComputations(
  limit: number = 10
): Promise<Computation[]> {
  const collection = await getCollection();
  const docs = await collection
    .find({})
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return docs.map(documentToComputation);
}

const operationToKey: Record<OperationType, keyof ComputationDocument["jobs"]> = {
  ADD: "add",
  SUBTRACT: "subtract",
  MULTIPLY: "multiply",
  DIVIDE: "divide",
};

export async function updateJobResult(
  computationId: string,
  operation: OperationType,
  update: Partial<JobResult>
): Promise<void> {
  const collection = await getCollection();

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(computationId);
  } catch {
    throw new Error(`Invalid computation ID: ${computationId}`);
  }

  const jobKey = operationToKey[operation];
  const updateFields: Record<string, unknown> = {
    updatedAt: new Date(),
  };

  for (const [key, value] of Object.entries(update)) {
    updateFields[`jobs.${jobKey}.${key}`] = value;
  }

  await collection.updateOne({ _id: objectId }, { $set: updateFields });
}

export async function incrementCompletedJobs(
  computationId: string
): Promise<void> {
  const collection = await getCollection();

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(computationId);
  } catch {
    throw new Error(`Invalid computation ID: ${computationId}`);
  }

  await collection.updateOne(
    { _id: objectId },
    {
      $inc: { completedJobsCount: 1 },
      $set: { updatedAt: new Date() },
    }
  );
}

export async function updateComputationStatus(
  computationId: string,
  status: ComputationStatus
): Promise<void> {
  const collection = await getCollection();

  let objectId: ObjectId;
  try {
    objectId = new ObjectId(computationId);
  } catch {
    throw new Error(`Invalid computation ID: ${computationId}`);
  }

  await collection.updateOne(
    { _id: objectId },
    {
      $set: {
        status,
        updatedAt: new Date(),
      },
    }
  );
}

export async function checkAndUpdateComputationCompletion(
  computationId: string
): Promise<boolean> {
  const computation = await getComputation(computationId);
  if (!computation) {
    return false;
  }

  const allJobsCompleted = Object.values(computation.jobs).every(
    (job) => job.status === "completed" || job.status === "failed"
  );

  if (allJobsCompleted && computation.status !== "completed") {
    const hasFailures = Object.values(computation.jobs).some(
      (job) => job.status === "failed"
    );
    await updateComputationStatus(
      computationId,
      hasFailures ? "failed" : "completed"
    );
    return true;
  }

  return false;
}

export async function setupIndexes(): Promise<void> {
  const collection = await getCollection();

  await collection.createIndex({ status: 1 });
  await collection.createIndex({ createdAt: -1 });
  await collection.createIndex({ status: 1, createdAt: -1 });
}
