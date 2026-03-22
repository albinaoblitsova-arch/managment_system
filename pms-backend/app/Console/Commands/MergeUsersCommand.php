<?php

declare(strict_types=1);

namespace App\Console\Commands;

use App\Models\Comment;
use App\Models\ProjectMember;
use App\Models\Task;
use App\Models\TaskAssignee;
use App\Models\TimeRecord;
use App\Models\User;
use App\Models\UserTaskOrder;
use DB;
use Illuminate\Console\Command;

final class MergeUsersCommand extends Command
{
    protected $signature = 'app:command:merge_users {json : {"target@email.to": ["source@email.from", ...]}}';

    public function handle(): int
    {
        $input = $this->argument('json');

        $originalEmailToEmailsToMerge = json_decode($input);
        $errors = [];

        $emailToId = User::query()->pluck('id', 'email');
        foreach ($originalEmailToEmailsToMerge as $originalEmail => $emailsToMerge) {
            $originalId = $emailToId[$originalEmail] ?? null;
            if ($originalId === null) {
                $errors[] = "User with email <{$originalEmail}> not found";
                continue;
            }

            $idsToMerge = [];
            foreach ($emailsToMerge as $emailToMerge) {
                $idToMerge = $emailToId[$emailToMerge] ?? null;
                if ($idToMerge === null) {
                    $errors[] = "User with duplicate email <{$emailToMerge}> for <{$originalEmail}> not found";
                } else {
                    $idsToMerge[] = $idToMerge;
                }
            }

            if ($idsToMerge !== []) {
                DB::transaction(function () use ($originalId, $idsToMerge): void {
                    Comment::query()
                        ->withoutGlobalScope('commentAccessible')
                        ->whereIn('author_id', $idsToMerge)
                        ->update(['author_id' => $originalId]);
                    Task::query()
                        ->withoutGlobalScope('taskAccessible')
                        ->whereIn('author_id', $idsToMerge)
                        ->update(['author_id' => $originalId]);
                    TimeRecord::query()
                        ->withoutGlobalScope('timeRecordAccessible')
                        ->whereIn('user_id', $idsToMerge)
                        ->update(['user_id' => $originalId]);

                    $originalProjectIds = ProjectMember::query()->where('member_id', $originalId)->pluck('project_id');
                    ProjectMember::query()
                        ->whereIn('member_id', $idsToMerge)
                        ->whereNotIn('project_id', $originalProjectIds)
                        ->update(['member_id' => $originalId]);

                    $originalTaskIds = TaskAssignee::query()->where('user_id', $originalId)->pluck('task_id');
                    TaskAssignee::query()
                        ->whereIn('user_id', $idsToMerge)
                        ->whereNotIn('task_id', $originalTaskIds)
                        ->update(['user_id' => $originalId]);

                    UserTaskOrder::query()->whereIn('user_id', $idsToMerge)->delete();

                    User::query()->whereIn('id', $idsToMerge)->delete();
                });
            }
        }

        if ($errors !== []) {
            $this->error(implode("\n", $errors));
        }

        return 0;
    }
}
