<?php

declare(strict_types=1);

namespace App\Services;

use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use File;

class ProjectNameExportService
{
    public const DIR = 'evcqAyTH9zrFL2WVmtGJMAZUAOtZhXtn';
    public const FILE = self::DIR . DIRECTORY_SEPARATOR . 'project_name_list.json';

    public function export(): void
    {
        $projectNames = $this->getFolderAndProjectNames();
        $this->saveToJson($projectNames);
    }

    private function getFolderAndProjectNames(): array
    {
        $projectsSpace = Space::query()
            ->where('is_archived', false)
            ->where('name', 'Projects')
            ->first();

        $folderNames = [];
        if ($projectsSpace !== null) {
            $folderNames = Folder::query()
                ->where('is_archived', false)
                ->where('space_id', $projectsSpace->id)
                ->pluck('name')
                ->toArray();
        }

        $productionSpace = Space::query()
            ->where('is_archived', false)
            ->where('name', 'Production')
            ->first();

        $projectNames = [];
        if ($productionSpace !== null) {
            $productionProjectsFolder = Folder::query()
                ->where('is_archived', false)
                ->where('space_id', $productionSpace->id)
                ->where('name', 'Production Projects')
                ->first();

            if ($productionProjectsFolder !== null) {
                $projectNames = Project::query()
                    ->where('is_archived', false)
                    ->where('space_id', $productionSpace->id)
                    ->where('folder_id', $productionProjectsFolder->id)
                    ->pluck('name')
                    ->toArray();
            }
        }

        return array_values(array_unique(array_merge($folderNames, $projectNames)));
    }

    private function saveToJson(array $projectNames): void
    {
        if (!File::exists(public_path(self::DIR))) {
            File::makeDirectory(public_path(self::DIR));
        }
        File::put(public_path(self::FILE), json_encode($projectNames, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE));
    }
}
