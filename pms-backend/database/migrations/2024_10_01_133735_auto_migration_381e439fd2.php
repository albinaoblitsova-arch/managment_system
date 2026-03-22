<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigration381e439fd2 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER INDEX "guilds_pkey" RENAME TO "guilds__id__pk"');
        DB::statement('ALTER TABLE comments DROP CONSTRAINT comments_author_id_foreign');
        DB::statement('ALTER TABLE comments DROP CONSTRAINT comments_task_id_foreign');
        DB::statement('ALTER TABLE folders DROP CONSTRAINT folders_space_id_foreign');
        DB::statement('ALTER TABLE project_members DROP CONSTRAINT project_members_member_id_foreign');
        DB::statement('ALTER TABLE project_members DROP CONSTRAINT project_members_project_id_foreign');
        DB::statement('ALTER TABLE project_task_orders DROP CONSTRAINT project_task_orders_project_id_foreign');
        DB::statement('ALTER TABLE project_task_orders DROP CONSTRAINT project_task_orders_task_id_foreign');
        DB::statement('ALTER TABLE projects DROP CONSTRAINT projects_folder_id_foreign');
        DB::statement('ALTER TABLE projects DROP CONSTRAINT projects_space_id_foreign');
        DB::statement('ALTER TABLE task_assignees DROP CONSTRAINT task_assignees_task_id_foreign');
        DB::statement('ALTER TABLE task_assignees DROP CONSTRAINT task_assignees_user_id_foreign');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks_author_id_foreign');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks_parent_id_foreign');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks_project_id_foreign');
        DB::statement('ALTER TABLE time_records DROP CONSTRAINT time_records_task_id_foreign');
        DB::statement('ALTER TABLE time_records DROP CONSTRAINT time_records_user_id_foreign');
        DB::statement('ALTER TABLE user_task_orders DROP CONSTRAINT user_task_orders_task_id_foreign');
        DB::statement('ALTER TABLE user_task_orders DROP CONSTRAINT user_task_orders_user_id_foreign');
        DB::statement('ALTER TABLE users DROP CONSTRAINT users_guild_id_foreign');
        DB::statement('ALTER TABLE "comments" DROP CONSTRAINT IF EXISTS comments_clickup_id_unique');
        DB::statement('DROP INDEX IF EXISTS comments_clickup_id_unique');
        DB::statement('ALTER TABLE "failed_jobs" DROP CONSTRAINT IF EXISTS failed_jobs_uuid_unique');
        DB::statement('DROP INDEX IF EXISTS failed_jobs_uuid_unique');
        DB::statement('ALTER TABLE "folders" DROP CONSTRAINT IF EXISTS folders_clickup_id_unique');
        DB::statement('DROP INDEX IF EXISTS folders_clickup_id_unique');
        DB::statement('ALTER TABLE "guilds" DROP CONSTRAINT IF EXISTS guilds_name_unique');
        DB::statement('DROP INDEX IF EXISTS guilds_name_unique');
        DB::statement('DROP INDEX jobs_queue_index');
        DB::statement('ALTER TABLE "project_members" DROP CONSTRAINT IF EXISTS project_members_project_id_member_id_unique');
        DB::statement('DROP INDEX IF EXISTS project_members_project_id_member_id_unique');
        DB::statement('ALTER TABLE "project_task_orders" DROP CONSTRAINT IF EXISTS project_task_orders_project_id_task_id_unique');
        DB::statement('DROP INDEX IF EXISTS project_task_orders_project_id_task_id_unique');
        DB::statement('ALTER TABLE "projects" DROP CONSTRAINT IF EXISTS projects_clickup_id_unique');
        DB::statement('DROP INDEX IF EXISTS projects_clickup_id_unique');
        DB::statement('ALTER TABLE "projects" DROP CONSTRAINT IF EXISTS projects_weeek_id_unique');
        DB::statement('DROP INDEX IF EXISTS projects_weeek_id_unique');
        DB::statement('DROP INDEX sessions_last_activity_index');
        DB::statement('DROP INDEX sessions_user_id_index');
        DB::statement('ALTER TABLE "spaces" DROP CONSTRAINT IF EXISTS spaces_clickup_id_unique');
        DB::statement('DROP INDEX IF EXISTS spaces_clickup_id_unique');
        DB::statement('ALTER TABLE "task_assignees" DROP CONSTRAINT IF EXISTS task_assignees_task_id_user_id_unique');
        DB::statement('DROP INDEX IF EXISTS task_assignees_task_id_user_id_unique');
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks_clickup_id_unique');
        DB::statement('DROP INDEX IF EXISTS tasks_clickup_id_unique');
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks_parent_weeek_id_unique');
        DB::statement('DROP INDEX IF EXISTS tasks_parent_weeek_id_unique');
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks_weeek_id_unique');
        DB::statement('DROP INDEX IF EXISTS tasks_weeek_id_unique');
        DB::statement('ALTER TABLE "time_records" DROP CONSTRAINT IF EXISTS time_records_everhour_id_unique');
        DB::statement('DROP INDEX IF EXISTS time_records_everhour_id_unique');
        DB::statement('ALTER TABLE "time_records" DROP CONSTRAINT IF EXISTS time_records_weeek_id_unique');
        DB::statement('DROP INDEX IF EXISTS time_records_weeek_id_unique');
        DB::statement('ALTER TABLE "user_task_orders" DROP CONSTRAINT IF EXISTS user_task_orders_user_id_task_id_unique');
        DB::statement('DROP INDEX IF EXISTS user_task_orders_user_id_task_id_unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users_clickup_id_unique');
        DB::statement('DROP INDEX IF EXISTS users_clickup_id_unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users_email_unique');
        DB::statement('DROP INDEX IF EXISTS users_email_unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users_google_id_unique');
        DB::statement('DROP INDEX IF EXISTS users_google_id_unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users_weeek_id_unique');
        DB::statement('DROP INDEX IF EXISTS users_weeek_id_unique');
        DB::statement('ALTER TABLE "comments" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "failed_jobs" ALTER COLUMN "uuid" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "folders" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "folders" ALTER COLUMN "name" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "guilds" ALTER COLUMN "id" DROP DEFAULT');
        DB::statement('ALTER TABLE "guilds" ALTER COLUMN "id" ADD GENERATED BY DEFAULT AS IDENTITY');
        $maxId = (DB::table('guilds')->max('id') ?? 0) + 1;
        DB::statement("ALTER TABLE \"guilds\" ALTER COLUMN \"id\" RESTART WITH {$maxId}");
        DB::statement('ALTER TABLE "guilds" ALTER COLUMN "name" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "job_batches" ALTER COLUMN "id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "job_batches" ALTER COLUMN "name" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "jobs" ALTER COLUMN "queue" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "password_reset_tokens" ALTER COLUMN "email" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "password_reset_tokens" ALTER COLUMN "token" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "projects" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "projects" ALTER COLUMN "name" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "sessions" ALTER COLUMN "id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "spaces" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "spaces" ALTER COLUMN "name" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "parent_clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "status" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "time_records" ALTER COLUMN "everhour_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "time_records" ALTER COLUMN "weeek_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "email" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_id" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_token" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "name" SET DATA TYPE varchar(250)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "weeek_id" SET DATA TYPE varchar(250)');
        DB::statement('DROP SEQUENCE IF EXISTS guilds_id_seq');
        DB::statement('CREATE UNIQUE INDEX failed_jobs__uuid__unique ON "failed_jobs" ("uuid")');
        DB::statement('CREATE UNIQUE INDEX folders__clickup_id__unique ON "folders" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX guilds__name__unique ON "guilds" ("name")');
        DB::statement('CREATE INDEX jobs__queue__index ON "jobs" ("queue")');
        DB::statement('CREATE UNIQUE INDEX project_members__project_id__member_id__unique ON "project_members" ("project_id", "member_id")');
        DB::statement('CREATE UNIQUE INDEX project_task_orders__project_id__task_id__unique ON "project_task_orders" ("project_id", "task_id")');
        DB::statement('CREATE UNIQUE INDEX projects__clickup_id__unique ON "projects" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX projects__weeek_id__unique ON "projects" ("weeek_id")');
        DB::statement('CREATE INDEX sessions__user_id__index ON "sessions" ("user_id")');
        DB::statement('CREATE INDEX sessions__last_activity__index ON "sessions" ("last_activity")');
        DB::statement('CREATE UNIQUE INDEX spaces__clickup_id__unique ON "spaces" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX task_assignees__task_id__user_id__unique ON "task_assignees" ("task_id", "user_id")');
        DB::statement('CREATE UNIQUE INDEX tasks__clickup_id__unique ON "tasks" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX tasks__weeek_id__unique ON "tasks" ("weeek_id")');
        DB::statement('CREATE UNIQUE INDEX tasks__parent_weeek_id__unique ON "tasks" ("parent_weeek_id")');
        DB::statement('CREATE UNIQUE INDEX time_records__weeek_id__unique ON "time_records" ("weeek_id")');
        DB::statement('CREATE UNIQUE INDEX time_records__everhour_id__unique ON "time_records" ("everhour_id")');
        DB::statement('CREATE UNIQUE INDEX user_task_orders__user_id__task_id__unique ON "user_task_orders" ("user_id", "task_id")');
        DB::statement('CREATE UNIQUE INDEX users__clickup_id__unique ON "users" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX users__weeek_id__unique ON "users" ("weeek_id")');
        DB::statement('CREATE UNIQUE INDEX users__email__unique ON "users" ("email")');
        DB::statement('CREATE UNIQUE INDEX users__google_id__unique ON "users" ("google_id")');
        DB::statement('
            ALTER TABLE "comments"
            ADD CONSTRAINT comments__task_id__fk
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "comments"
            ADD CONSTRAINT comments__author_id__fk
            FOREIGN KEY ("author_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "folders"
            ADD CONSTRAINT folders__space_id__fk
            FOREIGN KEY ("space_id")
            REFERENCES "spaces"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_members"
            ADD CONSTRAINT project_members__project_id__fk
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_members"
            ADD CONSTRAINT project_members__member_id__fk
            FOREIGN KEY ("member_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_task_orders"
            ADD CONSTRAINT project_task_orders__project_id__fk
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_task_orders"
            ADD CONSTRAINT project_task_orders__task_id__fk
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "projects"
            ADD CONSTRAINT projects__folder_id__fk
            FOREIGN KEY ("folder_id")
            REFERENCES "folders"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "projects"
            ADD CONSTRAINT projects__space_id__fk
            FOREIGN KEY ("space_id")
            REFERENCES "spaces"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "task_assignees"
            ADD CONSTRAINT task_assignees__task_id__fk
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "task_assignees"
            ADD CONSTRAINT task_assignees__user_id__fk
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks__project_id__fk
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks__parent_id__fk
            FOREIGN KEY ("parent_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks__author_id__fk
            FOREIGN KEY ("author_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "time_records"
            ADD CONSTRAINT time_records__user_id__fk
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "time_records"
            ADD CONSTRAINT time_records__task_id__fk
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "user_task_orders"
            ADD CONSTRAINT user_task_orders__user_id__fk
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "user_task_orders"
            ADD CONSTRAINT user_task_orders__task_id__fk
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "users"
            ADD CONSTRAINT users__guild_id__fk
            FOREIGN KEY ("guild_id")
            REFERENCES "guilds"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
    }

    public function down(): void
    {
        DB::statement('ALTER INDEX "guilds__id__pk" RENAME TO "guilds_pkey"');
        DB::statement('ALTER TABLE comments DROP CONSTRAINT comments__task_id__fk');
        DB::statement('ALTER TABLE comments DROP CONSTRAINT comments__author_id__fk');
        DB::statement('ALTER TABLE folders DROP CONSTRAINT folders__space_id__fk');
        DB::statement('ALTER TABLE project_members DROP CONSTRAINT project_members__project_id__fk');
        DB::statement('ALTER TABLE project_members DROP CONSTRAINT project_members__member_id__fk');
        DB::statement('ALTER TABLE projects DROP CONSTRAINT projects__folder_id__fk');
        DB::statement('ALTER TABLE projects DROP CONSTRAINT projects__space_id__fk');
        DB::statement('ALTER TABLE project_task_orders DROP CONSTRAINT project_task_orders__project_id__fk');
        DB::statement('ALTER TABLE project_task_orders DROP CONSTRAINT project_task_orders__task_id__fk');
        DB::statement('ALTER TABLE task_assignees DROP CONSTRAINT task_assignees__task_id__fk');
        DB::statement('ALTER TABLE task_assignees DROP CONSTRAINT task_assignees__user_id__fk');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks__project_id__fk');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks__parent_id__fk');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks__author_id__fk');
        DB::statement('ALTER TABLE time_records DROP CONSTRAINT time_records__user_id__fk');
        DB::statement('ALTER TABLE time_records DROP CONSTRAINT time_records__task_id__fk');
        DB::statement('ALTER TABLE user_task_orders DROP CONSTRAINT user_task_orders__user_id__fk');
        DB::statement('ALTER TABLE user_task_orders DROP CONSTRAINT user_task_orders__task_id__fk');
        DB::statement('ALTER TABLE users DROP CONSTRAINT users__guild_id__fk');
        DB::statement('ALTER TABLE "folders" DROP CONSTRAINT IF EXISTS folders__clickup_id__unique');
        DB::statement('DROP INDEX IF EXISTS folders__clickup_id__unique');
        DB::statement('ALTER TABLE "guilds" DROP CONSTRAINT IF EXISTS guilds__name__unique');
        DB::statement('DROP INDEX IF EXISTS guilds__name__unique');
        DB::statement('ALTER TABLE "project_members" DROP CONSTRAINT IF EXISTS project_members__project_id__member_id__unique');
        DB::statement('DROP INDEX IF EXISTS project_members__project_id__member_id__unique');
        DB::statement('ALTER TABLE "projects" DROP CONSTRAINT IF EXISTS projects__clickup_id__unique');
        DB::statement('DROP INDEX IF EXISTS projects__clickup_id__unique');
        DB::statement('ALTER TABLE "projects" DROP CONSTRAINT IF EXISTS projects__weeek_id__unique');
        DB::statement('DROP INDEX IF EXISTS projects__weeek_id__unique');
        DB::statement('ALTER TABLE "project_task_orders" DROP CONSTRAINT IF EXISTS project_task_orders__project_id__task_id__unique');
        DB::statement('DROP INDEX IF EXISTS project_task_orders__project_id__task_id__unique');
        DB::statement('ALTER TABLE "spaces" DROP CONSTRAINT IF EXISTS spaces__clickup_id__unique');
        DB::statement('DROP INDEX IF EXISTS spaces__clickup_id__unique');
        DB::statement('ALTER TABLE "task_assignees" DROP CONSTRAINT IF EXISTS task_assignees__task_id__user_id__unique');
        DB::statement('DROP INDEX IF EXISTS task_assignees__task_id__user_id__unique');
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks__clickup_id__unique');
        DB::statement('DROP INDEX IF EXISTS tasks__clickup_id__unique');
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks__weeek_id__unique');
        DB::statement('DROP INDEX IF EXISTS tasks__weeek_id__unique');
        DB::statement('ALTER TABLE "tasks" DROP CONSTRAINT IF EXISTS tasks__parent_weeek_id__unique');
        DB::statement('DROP INDEX IF EXISTS tasks__parent_weeek_id__unique');
        DB::statement('ALTER TABLE "time_records" DROP CONSTRAINT IF EXISTS time_records__weeek_id__unique');
        DB::statement('DROP INDEX IF EXISTS time_records__weeek_id__unique');
        DB::statement('ALTER TABLE "time_records" DROP CONSTRAINT IF EXISTS time_records__everhour_id__unique');
        DB::statement('DROP INDEX IF EXISTS time_records__everhour_id__unique');
        DB::statement('ALTER TABLE "user_task_orders" DROP CONSTRAINT IF EXISTS user_task_orders__user_id__task_id__unique');
        DB::statement('DROP INDEX IF EXISTS user_task_orders__user_id__task_id__unique');
        DB::statement('ALTER TABLE "failed_jobs" DROP CONSTRAINT IF EXISTS failed_jobs__uuid__unique');
        DB::statement('DROP INDEX IF EXISTS failed_jobs__uuid__unique');
        DB::statement('DROP INDEX jobs__queue__index');
        DB::statement('DROP INDEX sessions__user_id__index');
        DB::statement('DROP INDEX sessions__last_activity__index');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users__clickup_id__unique');
        DB::statement('DROP INDEX IF EXISTS users__clickup_id__unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users__weeek_id__unique');
        DB::statement('DROP INDEX IF EXISTS users__weeek_id__unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users__email__unique');
        DB::statement('DROP INDEX IF EXISTS users__email__unique');
        DB::statement('ALTER TABLE "users" DROP CONSTRAINT IF EXISTS users__google_id__unique');
        DB::statement('DROP INDEX IF EXISTS users__google_id__unique');
        DB::statement('CREATE SEQUENCE guilds_id_seq');
        DB::statement('ALTER TABLE "comments" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "folders" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "folders" ALTER COLUMN "name" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "guilds" ALTER COLUMN "id" DROP IDENTITY');
        DB::statement('ALTER TABLE "guilds" ALTER COLUMN "id" SET DEFAULT nextval(\'guilds_id_seq\'::regclass)');
        DB::statement('ALTER TABLE "guilds" ALTER COLUMN "name" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "projects" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "projects" ALTER COLUMN "name" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "spaces" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "spaces" ALTER COLUMN "name" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "parent_clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "tasks" ALTER COLUMN "status" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "time_records" ALTER COLUMN "weeek_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "time_records" ALTER COLUMN "everhour_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "failed_jobs" ALTER COLUMN "uuid" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "job_batches" ALTER COLUMN "id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "job_batches" ALTER COLUMN "name" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "jobs" ALTER COLUMN "queue" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "password_reset_tokens" ALTER COLUMN "email" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "password_reset_tokens" ALTER COLUMN "token" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "sessions" ALTER COLUMN "id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "clickup_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "weeek_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "name" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "email" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_id" SET DATA TYPE varchar(255)');
        DB::statement('ALTER TABLE "users" ALTER COLUMN "google_token" SET DATA TYPE varchar(255)');
        DB::statement('CREATE UNIQUE INDEX comments_clickup_id_unique ON "comments" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX folders_clickup_id_unique ON "folders" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX guilds_name_unique ON "guilds" ("name")');
        DB::statement('CREATE UNIQUE INDEX project_members_project_id_member_id_unique ON "project_members" ("project_id", "member_id")');
        DB::statement('CREATE UNIQUE INDEX projects_clickup_id_unique ON "projects" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX projects_weeek_id_unique ON "projects" ("weeek_id")');
        DB::statement('CREATE UNIQUE INDEX project_task_orders_project_id_task_id_unique ON "project_task_orders" ("project_id", "task_id")');
        DB::statement('CREATE UNIQUE INDEX spaces_clickup_id_unique ON "spaces" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX task_assignees_task_id_user_id_unique ON "task_assignees" ("task_id", "user_id")');
        DB::statement('CREATE UNIQUE INDEX tasks_clickup_id_unique ON "tasks" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX tasks_parent_weeek_id_unique ON "tasks" ("parent_weeek_id")');
        DB::statement('CREATE UNIQUE INDEX tasks_weeek_id_unique ON "tasks" ("weeek_id")');
        DB::statement('CREATE UNIQUE INDEX time_records_everhour_id_unique ON "time_records" ("everhour_id")');
        DB::statement('CREATE UNIQUE INDEX time_records_weeek_id_unique ON "time_records" ("weeek_id")');
        DB::statement('CREATE UNIQUE INDEX user_task_orders_user_id_task_id_unique ON "user_task_orders" ("user_id", "task_id")');
        DB::statement('CREATE UNIQUE INDEX failed_jobs_uuid_unique ON "failed_jobs" ("uuid")');
        DB::statement('CREATE INDEX jobs_queue_index ON "jobs" ("queue")');
        DB::statement('CREATE INDEX sessions_last_activity_index ON "sessions" ("last_activity")');
        DB::statement('CREATE INDEX sessions_user_id_index ON "sessions" ("user_id")');
        DB::statement('CREATE UNIQUE INDEX users_clickup_id_unique ON "users" ("clickup_id")');
        DB::statement('CREATE UNIQUE INDEX users_email_unique ON "users" ("email")');
        DB::statement('CREATE UNIQUE INDEX users_google_id_unique ON "users" ("google_id")');
        DB::statement('CREATE UNIQUE INDEX users_weeek_id_unique ON "users" ("weeek_id")');
        DB::statement('
            ALTER TABLE "comments"
            ADD CONSTRAINT comments_author_id_foreign
            FOREIGN KEY ("author_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "comments"
            ADD CONSTRAINT comments_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "folders"
            ADD CONSTRAINT folders_space_id_foreign
            FOREIGN KEY ("space_id")
            REFERENCES "spaces"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_members"
            ADD CONSTRAINT project_members_member_id_foreign
            FOREIGN KEY ("member_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_members"
            ADD CONSTRAINT project_members_project_id_foreign
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "projects"
            ADD CONSTRAINT projects_folder_id_foreign
            FOREIGN KEY ("folder_id")
            REFERENCES "folders"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "projects"
            ADD CONSTRAINT projects_space_id_foreign
            FOREIGN KEY ("space_id")
            REFERENCES "spaces"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_task_orders"
            ADD CONSTRAINT project_task_orders_project_id_foreign
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "project_task_orders"
            ADD CONSTRAINT project_task_orders_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "task_assignees"
            ADD CONSTRAINT task_assignees_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "task_assignees"
            ADD CONSTRAINT task_assignees_user_id_foreign
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks_author_id_foreign
            FOREIGN KEY ("author_id")
            REFERENCES "users"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks_parent_id_foreign
            FOREIGN KEY ("parent_id")
            REFERENCES "tasks"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks_project_id_foreign
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE RESTRICT
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "time_records"
            ADD CONSTRAINT time_records_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "time_records"
            ADD CONSTRAINT time_records_user_id_foreign
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "user_task_orders"
            ADD CONSTRAINT user_task_orders_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "user_task_orders"
            ADD CONSTRAINT user_task_orders_user_id_foreign
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE RESTRICT
        ');
        DB::statement('
            ALTER TABLE "users"
            ADD CONSTRAINT users_guild_id_foreign
            FOREIGN KEY ("guild_id")
            REFERENCES "guilds"("id")
            ON DELETE SET NULL
            ON UPDATE RESTRICT
        ');
    }
}
