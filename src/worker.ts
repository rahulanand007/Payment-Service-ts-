import { config } from 'dotenv';
config();

import logger from './logger';
import startBroker from './messageBrokers/brokers/startBroker';

startBroker()
  .then(() => console.log('✅ Worker broker running'))
  .catch((err) => {
    logger.error('❌ Worker broker failed to start:', err);
    process.exit(1);
  });
