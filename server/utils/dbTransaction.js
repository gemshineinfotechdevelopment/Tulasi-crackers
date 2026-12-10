import mongoose from 'mongoose';

const unsupportedClients = new WeakSet();

/**
 * Returns true when the active MongoDB connection topology supports transactions
 * (Replica Set or Sharded cluster / mongos). Standalone mongod and MongoMemoryServer return false.
 */
export const supportsTransactions = () => {
  const client = mongoose.connection?.client;
  if (!client || unsupportedClients.has(client)) {
    return false;
  }
  const topologyType = client?.topology?.description?.type;
  return topologyType === 'ReplicaSetWithPrimary' || topologyType === 'Sharded';
};

/**
 * Executes `work(session)` inside a MongoDB transaction when supported, or directly
 * with `session = null` on standalone MongoDB instances.
 */
export const withOptionalTransaction = async (work, externalSession = null) => {
  if (externalSession) {
    return work(externalSession);
  }

  if (!supportsTransactions()) {
    return work(null);
  }

  const client = mongoose.connection?.client;
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const result = await work(session);
    await session.commitTransaction();
    return result;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    const msg = error?.message || '';
    if (
      error?.code === 20 ||
      msg.includes('Transaction numbers are only allowed on a replica set member or mongos')
    ) {
      if (client) unsupportedClients.add(client);
      return work(null);
    }
    throw error;
  } finally {
    await session.endSession();
  }
};
