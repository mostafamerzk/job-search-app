import bootstrap from "./src/modules/app.controller.js";
import express from 'express';
import { connectionDB } from "./src/DB/connection.js";
import { startOTPCleanupJob } from "./src/modules/auth/auth.cron.js";
const app =express();

await bootstrap(app,express);
await connectionDB();

startOTPCleanupJob()


app.listen(3000,()=>{
    console.log("server is running on port 3000")
})