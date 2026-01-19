import { schedulersConfig } from "../../../config/scheduler.config";
import { createScheduler } from "../../../utils/scheduler.util";
import { payoutService } from "../modules/payout/payout.service";

export const registerRiderScheduler = () => {
  createScheduler(
    schedulersConfig.riderPayout.cron,
    schedulersConfig.riderPayout.name,
    async () => {
      const now = new Date();
      const startOfMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1); // previous month start
      const endOfMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59); // previous month end

      await payoutService.createRiderPayouts(startOfMonth, endOfMonth);
    }
  );
};
