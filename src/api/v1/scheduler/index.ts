import logger from '../../../logger';
import { registerRiderScheduler } from './riderPayout.scheduler';
import './shopPayout.scheduler';
import { registerShopScheduler } from './shopPayout.scheduler';

export const startSchedulers = () => {
  registerRiderScheduler();
  registerShopScheduler();
  logger.info("Schedulers initialized");
};
