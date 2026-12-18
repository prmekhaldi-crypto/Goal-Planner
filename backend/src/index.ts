import { app } from "./app.js";
import { config } from "./config.js";
import { runMigrations } from "./db/index.js";

runMigrations();

app.listen(config.PORT, () => {
  console.log(`API sur http://localhost:${config.PORT}`);
});
