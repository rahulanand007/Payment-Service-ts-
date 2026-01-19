export const schedulersConfig = {
  shopPayout: {
    cron: "0 2 * * *", // every day at 2 AM
    name: "Shop Payout Scheduler",
  },
  riderPayout: {
    cron: "0 3 1 * *", // every month on 1st at 3 AM
    name: "Rider Payout Scheduler",
  },
};
