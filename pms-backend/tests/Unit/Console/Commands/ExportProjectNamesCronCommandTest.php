<?php

declare(strict_types=1);

namespace Tests\Unit\Console\Commands;

use App\Console\Commands\ExportProjectNamesCronCommand;
use App\Models\Folder;
use App\Models\Project;
use App\Models\Space;
use App\Services\ProjectNameExportService;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class ExportProjectNamesCronCommandTest extends TestCase
{
    public function testExport(): void
    {
        $this->markTestSkipped();

        Storage::fake('public');

        $projectsSpace = Space::factory()->create(['name' => 'Projects', 'is_private' => false, 'is_archived' => false]);

        Folder::factory()->createMany([
            ['space_id' => $projectsSpace->id, 'is_archived' => false, 'name' => 'A'],
            ['space_id' => $projectsSpace->id, 'is_archived' => false, 'name' => 'B'],
            ['space_id' => $projectsSpace->id, 'is_archived' => false, 'name' => 'C'],
            ['space_id' => $projectsSpace->id, 'is_archived' => true, 'name' => 'E'],
            ['space_id' => $projectsSpace->id, 'is_archived' => true, 'name' => 'F'],
        ])->pluck('name')->toArray();

        $productionSpace = Space::factory()->create(['name' => 'Production', 'is_private' => false, 'is_archived' => false]);

        $productionFolder = Folder::factory()->create([
            'space_id' => $productionSpace->id,
            'is_archived' => false,
            'name' => 'Production Projects',
        ]);

        $projectData = ['space_id' => $productionSpace->id, 'folder_id' => $productionFolder->id, 'is_archived' => false, 'is_private' => false];
        Project::factory()->createMany([
            array_merge($projectData, ['name' => 'A']),
            array_merge($projectData, ['name' => 'B']),
            array_merge($projectData, ['name' => 'B']),
            array_merge($projectData, ['name' => 'C']),
            array_merge($projectData, ['name' => 'D']),
            array_merge($projectData, ['is_archived' => true, 'name' => 'E']),
            array_merge($projectData, ['is_private' => true, 'name' => 'F']),
            array_merge($projectData, ['is_archived' => true, 'is_private' => true, 'name' => 'G']),
        ])->pluck('name')->toArray();

        $this->artisan(ExportProjectNamesCronCommand::class)->assertSuccessful();

        $expectedNames = [
            'A',
            'B',
            'C',
            'D',
        ];

        $content = Storage::disk('public')->get(ProjectNameExportService::FILE);
        $actualNames = json_decode($content, true);

        $this->assertEqualsCanonicalizing($expectedNames, $actualNames);
    }
}
