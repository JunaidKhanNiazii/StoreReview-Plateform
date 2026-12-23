import { connectDB, disconnectDB } from '../config/db.js';
import { jobs } from '../jobs/index.js';

await connectDB();
const name = process.argv[2];
if (!jobs[name]) {
  console.log('Use one of:', Object.keys(jobs).join(', '));
} else {
  await jobs[name]();
  console.log(`${name} done`);
}
await disconnectDB();