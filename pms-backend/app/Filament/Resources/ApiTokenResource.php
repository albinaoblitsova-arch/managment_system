<?php

declare(strict_types=1);

namespace App\Filament\Resources;

use App\Filament\Resources\ApiTokenResource\Pages;
use App\Models\User;
use Filament\Resources\Resource;
use Filament\Tables;
use Filament\Tables\Table;
use Illuminate\Database\Eloquent\Collection;
use Laravel\Sanctum\PersonalAccessToken;
use Spatie\Activitylog\Facades\Activity;

class ApiTokenResource extends Resource
{
    protected static ?string $model = PersonalAccessToken::class;

    protected static ?string $navigationIcon = 'heroicon-o-key';

    protected static ?string $navigationLabel = 'API Tokens';

    protected static ?string $modelLabel = 'API Token';

    protected static ?string $pluralModelLabel = 'API Tokens';

    public static function table(Table $table): Table
    {
        return $table
            ->columns([
                Tables\Columns\TextColumn::make('tokenable.name')
                    ->label('User')
                    ->searchable()
                    ->sortable(),

                Tables\Columns\TextColumn::make('name')
                    ->label('Token Name')
                    ->searchable()
                    ->sortable(),

                Tables\Columns\TextColumn::make('permissions')
                    ->label('Permissions')
                    ->getStateUsing(
                        fn (PersonalAccessToken $record) => in_array('write', $record->abilities) ? 'Full access' : 'Read only'
                    )
                    ->badge()
                    ->color(
                        fn (PersonalAccessToken $record) => in_array('write', $record->abilities) ? 'warning' : 'info'
                    ),

                Tables\Columns\TextColumn::make('last_used_at')
                    ->label('Last Used')
                    ->dateTime()
                    ->placeholder('Never')
                    ->sortable(),

                Tables\Columns\TextColumn::make('expires_at')
                    ->label('Expires')
                    ->dateTime()
                    ->placeholder('Never')
                    ->sortable(),

                Tables\Columns\TextColumn::make('created_at')
                    ->label('Created')
                    ->dateTime()
                    ->sortable()
                    ->toggleable(isToggledHiddenByDefault: true),
            ])
            ->filters([
                Tables\Filters\SelectFilter::make('tokenable_id')
                    ->label('User')
                    ->options(
                        User::query()
                            ->whereHas('tokens')
                            ->pluck('name', 'id')
                    ),
            ])
            ->actions([
                Tables\Actions\DeleteAction::make()
                    ->before(function (PersonalAccessToken $record) {
                        Activity::causedBy(auth()->user())
                            ->event('deleted')
                            ->withProperties([
                                'token_id' => $record->id,
                                'token_name' => $record->name,
                                'for_user' => $record->tokenable?->name,
                                'for_user_id' => $record->tokenable_id,
                                'abilities' => $record->abilities,
                            ])
                            ->log('Deleted API token');
                    }),
            ])
            ->bulkActions([
                Tables\Actions\BulkActionGroup::make([
                    Tables\Actions\DeleteBulkAction::make()
                        ->before(function (Collection $records) {
                            foreach ($records as $record) {
                                Activity::causedBy(auth()->user())
                                    ->event('deleted')
                                    ->withProperties([
                                        'token_id' => $record->id,
                                        'token_name' => $record->name,
                                        'for_user' => $record->tokenable?->name,
                                        'for_user_id' => $record->tokenable_id,
                                        'abilities' => $record->abilities,
                                    ])
                                    ->log('Deleted API token (bulk)');
                            }
                        }),
                ]),
            ])
            ->defaultSort('created_at', 'desc');
    }

    public static function getRelations(): array
    {
        return [];
    }

    public static function getPages(): array
    {
        return [
            'index' => Pages\ListApiTokens::route('/'),
            'create' => Pages\CreateApiToken::route('/create'),
        ];
    }

    public static function canEdit($record): bool
    {
        return false;
    }
}
