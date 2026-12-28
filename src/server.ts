import app from './app';
import { initDB } from './config/db';
import config from './config/env';

const main = async () => {
  const port = config.port;

  await initDB();

  app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
  });
};

main();
