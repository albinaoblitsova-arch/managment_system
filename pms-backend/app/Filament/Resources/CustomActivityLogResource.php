<?php

declare(strict_types=1);

namespace App\Filament\Resources;

use App\Filament\Resources\CustomActivityLogResource\Pages\ListActivitylog;
use App\Filament\Resources\CustomActivityLogResource\Pages\ViewActivitylog;
use Filament\Tables\Columns\Column;
use Filament\Tables\Columns\TextColumn;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Str;
use Livewire\Component as Livewire;
use Rmsramos\Activitylog\RelationManagers\ActivitylogRelationManager;
use Rmsramos\Activitylog\Resources\ActivitylogResource;
use Spatie\Activitylog\Models\Activity;

class CustomActivityLogResource extends ActivitylogResource
{
    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                static::getLogNameColumnComponent(),
                static::getEventColumnComponent(),
                static::getSubjectTypeColumnComponent(),
                static::getCauserNameColumnComponent(),
                static::getPropertiesColumnComponent(),
                static::getCreatedAtColumnComponent(),
            ])
            ->defaultSort(
                config('filament-activitylog.resources.default_sort_column', 'created_at'),
                config('filament-activitylog.resources.default_sort_direction', 'desc')
            )
            ->filters([
                static::getDateFilterComponent(),
                static::getEventFilterComponent(),
                static::getLogNameFilterComponent(),
            ]);
    }

    public static function getSubjectTypeColumnComponent(): Column
    {
        return TextColumn::make('subject_type')
            ->label(__('activitylog::tables.columns.subject_type.label'))
            ->formatStateUsing(function ($state, Model $record) {
                // @var Activity $record
                if (!$state) {
                    return '-';
                }

                // For API tokens, show the token name from properties
                if ($state === 'Laravel\Sanctum\PersonalAccessToken') {
                    $tokenName = $record->properties['token_name'] ?? null;
                    if ($tokenName) {
                        $subjectInfo = 'API Token: ' . $tokenName;

                        if (!$record->subject) {
                            $subjectInfo .= __('activitylog::tables.columns.subject_type.deleted');
                        }

                        return $subjectInfo;
                    }
                }

                // Default behavior for other models
                $subjectInfo = Str::of($state)->afterLast('\\')->headline() . ' # ' . $record->subject_id;

                if ($record->subject) {
                    if (method_exists($record->subject, 'trashed') && $record->subject->trashed()) {
                        $subjectInfo .= __('activitylog::tables.columns.subject_type.soft_deleted');
                    }
                } else {
                    $subjectInfo .= __('activitylog::tables.columns.subject_type.deleted');
                }

                return $subjectInfo;
            })
            ->searchable()
            ->hidden(fn (Livewire $livewire) => $livewire instanceof ActivitylogRelationManager);
    }

    public static function getPages(): array
    {
        return [
            'index' => ListActivitylog::route('/'),
            'view' => ViewActivitylog::route('/{record}'),
        ];
    }
}
