import { NhostClient } from '@nhost/react';
import { config } from './config';

const nhost = new NhostClient({
  subdomain: config.nhost.subdomain,
  region: config.nhost.region,
});

export default nhost;
