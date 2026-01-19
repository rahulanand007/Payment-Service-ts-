
import cron from "node-cron";
import logger from "../logger";

export const createScheduler = (
  cronExp: string,
  taskName: string,
  taskFn: () => Promise<void>
) => {
  cron.schedule(cronExp, async () => {
    logger.info(`[Scheduler] Starting ${taskName}...`);
    try {
      await taskFn();
      logger.info(`[Scheduler] Finished ${taskName} successfully`);
    } catch (err) {
      logger.error(`[Scheduler] Error in ${taskName}`, err);
    }
  });
};
