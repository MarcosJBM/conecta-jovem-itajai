CREATE TABLE "profile_avatars" (
    "user_id" UUID NOT NULL,
    "media_type" VARCHAR(32) NOT NULL,
    "content" BYTEA NOT NULL,
    CONSTRAINT "profile_avatars_pkey" PRIMARY KEY ("user_id"),
    CONSTRAINT "profile_avatars_user_id_fkey"
        FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE
);
