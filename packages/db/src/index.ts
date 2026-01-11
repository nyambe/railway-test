export { getDb, getMongoClient, closeConnection } from "./client.js";
export {
  createComputation,
  getComputation,
  getRecentComputations,
  updateJobResult,
  incrementCompletedJobs,
  updateComputationStatus,
  checkAndUpdateComputationCompletion,
  setupIndexes,
} from "./models/computation.model.js";
