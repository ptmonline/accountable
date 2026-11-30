import { reseed } from "./helpers";

// Start every run from the sample data. The reset empties and refills the tables in place,
// because the test backend may already have the database open (deleting it would break writes).
export default function globalSetup(): void {
  reseed();
}
