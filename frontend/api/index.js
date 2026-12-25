import { createRequire } from "module";
const require = createRequire(import.meta.url);
const app = require("./_lib/app.cjs");
export default app;
