<?php

declare(strict_types=1);

namespace App\Filament\Resources\ApiTokenResource\Pages;

use App\Filament\Resources\ApiTokenResource;
use App\Models\User;
use Carbon\Carbon;
use Closure;
use Filament\Actions\Action;
use Filament\Forms;
use Filament\Forms\Concerns\InteractsWithForms;
use Filament\Forms\Contracts\HasForms;
use Filament\Forms\Form;
use Filament\Notifications\Notification;
use Filament\Resources\Pages\Page;
use Spatie\Activitylog\Facades\Activity;

class CreateApiToken extends Page implements HasForms
{
    use InteractsWithForms;

    public ?array $data = [];

    public ?string $plainTextToken = null;

    protected static string $resource = ApiTokenResource::class;

    protected static string $view = 'filament.resources.api-token-resource.pages.create-api-token';

    public function mount(): void
    {
        $this->form->fill();
    }

    public function form(Form $form): Form
    {
        return $form
            ->schema([
                Forms\Components\Select::make('user_id')
                    ->label('User')
                    ->options(
                        User::query()
                            ->whereNull('deactivated_at')
                            ->orderBy('name')
                            ->pluck('name', 'id')
                    )
                    ->searchable()
                    ->required()
                    ->rule(function () {
                        return function (string $attribute, $value, Closure $fail) {
                            $user = User::find($value);
                            if ($user === null || $user->deactivated_at !== null) {
                                $fail('The selected user does not exist or is deactivated.');
                            }
                        };
                    }),

                Forms\Components\TextInput::make('name')
                    ->label('Token Name')
                    ->placeholder('e.g., CI/CD, CRM Integration')
                    ->required()
                    ->maxLength(255),

                Forms\Components\Radio::make('abilities')
                    ->label('Permissions')
                    ->options([
                        'read' => 'Read only (queries)',
                        'write' => 'Full access (queries + mutations)',
                    ])
                    ->default('read')
                    ->required(),

                Forms\Components\Select::make('expires_at')
                    ->label('Expiration')
                    ->options([
                        '' => 'Never',
                        '30_days' => '30 days',
                        '90_days' => '90 days',
                        '1_year' => '1 year',
                    ])
                    ->default(''),
            ])
            ->statePath('data');
    }

    public function create(): void
    {
        $data = $this->form->getState();

        /** @var User $user */
        $user = User::findOrFail($data['user_id']);

        $abilities = $data['abilities'] === 'write' ? ['read', 'write'] : ['read'];

        $expiresAt = match ($data['expires_at'] ?? '') {
            '30_days' => Carbon::now()->addDays(30),
            '90_days' => Carbon::now()->addDays(90),
            '1_year' => Carbon::now()->addYear(),
            default => null,
        };

        $token = $user->createToken($data['name'], $abilities, $expiresAt);
        $this->plainTextToken = $token->plainTextToken;

        Activity::causedBy(auth()->user())
            ->performedOn($token->accessToken)
            ->event('created')
            ->withProperties([
                'token_name' => $data['name'],
                'for_user' => $user->name,
                'for_user_id' => $user->id,
                'abilities' => $abilities,
                'expires_at' => $expiresAt?->toIso8601String(),
            ])
            ->log('Created API token');

        Notification::make()
            ->success()
            ->title('Token created successfully')
            ->body('Copy the token below. You won\'t be able to see it again!')
            ->send();
    }

    public function getTitle(): string
    {
        return 'Create API Token';
    }

    protected function getFormActions(): array
    {
        return [
            Action::make('create')
                ->label('Create Token')
                ->submit('create'),
        ];
    }
}
