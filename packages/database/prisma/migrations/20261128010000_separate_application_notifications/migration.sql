CREATE TABLE "job_application_notifications" (
    "status_change_id" UUID NOT NULL,
    CONSTRAINT "job_application_notifications_pkey" PRIMARY KEY ("status_change_id"),
    CONSTRAINT "job_application_notifications_status_change_id_fkey"
        FOREIGN KEY ("status_change_id") REFERENCES "job_application_status_changes"("id") ON DELETE CASCADE ON UPDATE CASCADE
);

INSERT INTO "job_application_notifications" ("status_change_id")
SELECT "id" FROM "job_application_status_changes"
WHERE "read_at" IS NULL AND "new_status" IN ('APPROVED', 'REJECTED');

ALTER TABLE "job_application_status_changes" DROP COLUMN "read_at";
