<?php

declare(strict_types=1);

use Illuminate\Database\Migrations\Migration;

class AutoMigrationA75f0be817 extends Migration
{
    public function up(): void
    {
        DB::statement('ALTER INDEX "comments_pkey" RENAME TO "comments__id__pk"');
        DB::statement('ALTER INDEX "folders_pkey" RENAME TO "folders__id__pk"');
        DB::statement('ALTER INDEX "project_members_pkey" RENAME TO "project_members__id__pk"');
        DB::statement('ALTER INDEX "project_task_orders_pkey" RENAME TO "project_task_orders__id__pk"');
        DB::statement('ALTER INDEX "projects_pkey" RENAME TO "projects__id__pk"');
        DB::statement('ALTER INDEX "spaces_pkey" RENAME TO "spaces__id__pk"');
        DB::statement('ALTER INDEX "task_assignees_pkey" RENAME TO "task_assignees__id__pk"');
        DB::statement('ALTER INDEX "tasks_pkey" RENAME TO "tasks__id__pk"');
        DB::statement('ALTER INDEX "time_records_pkey" RENAME TO "time_records__id__pk"');
        DB::statement('ALTER INDEX "user_task_orders_pkey" RENAME TO "user_task_orders__id__pk"');
        DB::statement('ALTER INDEX "users_pkey" RENAME TO "users__id__pk"');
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

    public function down(): void
    {
        DB::statement('ALTER INDEX "comments__id__pk" RENAME TO "comments_pkey"');
        DB::statement('ALTER INDEX "folders__id__pk" RENAME TO "folders_pkey"');
        DB::statement('ALTER INDEX "project_members__id__pk" RENAME TO "project_members_pkey"');
        DB::statement('ALTER INDEX "projects__id__pk" RENAME TO "projects_pkey"');
        DB::statement('ALTER INDEX "project_task_orders__id__pk" RENAME TO "project_task_orders_pkey"');
        DB::statement('ALTER INDEX "spaces__id__pk" RENAME TO "spaces_pkey"');
        DB::statement('ALTER INDEX "task_assignees__id__pk" RENAME TO "task_assignees_pkey"');
        DB::statement('ALTER INDEX "tasks__id__pk" RENAME TO "tasks_pkey"');
        DB::statement('ALTER INDEX "time_records__id__pk" RENAME TO "time_records_pkey"');
        DB::statement('ALTER INDEX "user_task_orders__id__pk" RENAME TO "user_task_orders_pkey"');
        DB::statement('ALTER INDEX "users__id__pk" RENAME TO "users_pkey"');
        DB::statement('ALTER TABLE comments DROP CONSTRAINT comments_task_id_foreign');
        DB::statement('ALTER TABLE comments DROP CONSTRAINT comments_author_id_foreign');
        DB::statement('ALTER TABLE folders DROP CONSTRAINT folders_space_id_foreign');
        DB::statement('ALTER TABLE project_members DROP CONSTRAINT project_members_project_id_foreign');
        DB::statement('ALTER TABLE project_members DROP CONSTRAINT project_members_member_id_foreign');
        DB::statement('ALTER TABLE projects DROP CONSTRAINT projects_folder_id_foreign');
        DB::statement('ALTER TABLE projects DROP CONSTRAINT projects_space_id_foreign');
        DB::statement('ALTER TABLE project_task_orders DROP CONSTRAINT project_task_orders_project_id_foreign');
        DB::statement('ALTER TABLE project_task_orders DROP CONSTRAINT project_task_orders_task_id_foreign');
        DB::statement('ALTER TABLE task_assignees DROP CONSTRAINT task_assignees_task_id_foreign');
        DB::statement('ALTER TABLE task_assignees DROP CONSTRAINT task_assignees_user_id_foreign');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks_project_id_foreign');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks_parent_id_foreign');
        DB::statement('ALTER TABLE tasks DROP CONSTRAINT tasks_author_id_foreign');
        DB::statement('ALTER TABLE time_records DROP CONSTRAINT time_records_user_id_foreign');
        DB::statement('ALTER TABLE time_records DROP CONSTRAINT time_records_task_id_foreign');
        DB::statement('ALTER TABLE user_task_orders DROP CONSTRAINT user_task_orders_user_id_foreign');
        DB::statement('ALTER TABLE user_task_orders DROP CONSTRAINT user_task_orders_task_id_foreign');
        DB::statement('ALTER TABLE users DROP CONSTRAINT users_guild_id_foreign');
        DB::statement('
            ALTER TABLE "comments"
            ADD CONSTRAINT comments_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "comments"
            ADD CONSTRAINT comments_author_id_foreign
            FOREIGN KEY ("author_id")
            REFERENCES "users"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "folders"
            ADD CONSTRAINT folders_space_id_foreign
            FOREIGN KEY ("space_id")
            REFERENCES "spaces"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "project_members"
            ADD CONSTRAINT project_members_project_id_foreign
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "project_members"
            ADD CONSTRAINT project_members_member_id_foreign
            FOREIGN KEY ("member_id")
            REFERENCES "users"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "projects"
            ADD CONSTRAINT projects_folder_id_foreign
            FOREIGN KEY ("folder_id")
            REFERENCES "folders"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "projects"
            ADD CONSTRAINT projects_space_id_foreign
            FOREIGN KEY ("space_id")
            REFERENCES "spaces"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "project_task_orders"
            ADD CONSTRAINT project_task_orders_project_id_foreign
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "project_task_orders"
            ADD CONSTRAINT project_task_orders_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "task_assignees"
            ADD CONSTRAINT task_assignees_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "task_assignees"
            ADD CONSTRAINT task_assignees_user_id_foreign
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks_project_id_foreign
            FOREIGN KEY ("project_id")
            REFERENCES "projects"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks_parent_id_foreign
            FOREIGN KEY ("parent_id")
            REFERENCES "tasks"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "tasks"
            ADD CONSTRAINT tasks_author_id_foreign
            FOREIGN KEY ("author_id")
            REFERENCES "users"("id")
            ON DELETE NO ACTION
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "time_records"
            ADD CONSTRAINT time_records_user_id_foreign
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "time_records"
            ADD CONSTRAINT time_records_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "user_task_orders"
            ADD CONSTRAINT user_task_orders_user_id_foreign
            FOREIGN KEY ("user_id")
            REFERENCES "users"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "user_task_orders"
            ADD CONSTRAINT user_task_orders_task_id_foreign
            FOREIGN KEY ("task_id")
            REFERENCES "tasks"("id")
            ON DELETE CASCADE
            ON UPDATE NO ACTION
        ');
        DB::statement('
            ALTER TABLE "users"
            ADD CONSTRAINT users_guild_id_foreign
            FOREIGN KEY ("guild_id")
            REFERENCES "guilds"("id")
            ON DELETE SET NULL
            ON UPDATE NO ACTION
        ');
    }
}
