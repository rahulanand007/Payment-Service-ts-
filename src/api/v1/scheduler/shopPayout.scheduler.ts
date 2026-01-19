import { schedulersConfig } from "../../../config/scheduler.config";
import { createScheduler } from "../../../utils/scheduler.util";
import { payoutService } from "../modules/payout/payout.service";

export const registerShopScheduler = () => {
  createScheduler(
    schedulersConfig.shopPayout.cron,
    schedulersConfig.shopPayout.name,
    async () => {
      const now = new Date();
      const yesterday = new Date(now);
      yesterday.setDate(now.getDate() - 1);
      await payoutService.createShopPayouts(yesterday, now);
    }
  );
};
