import cron from "node-cron";
import { trashService } from "./trash.service";

let isTrashCronStarted = false;

export function startTrashAutoPurgeCron() {
    if (isTrashCronStarted) {
        return;
    }

    isTrashCronStarted = true;

    cron.schedule("0 2 * * *", async () => {
        try {
            await trashService.autoPurgeExpiredItems();
        } catch (error) {
            console.error("Trash auto-purge job failed:", error);
        }
    });
}