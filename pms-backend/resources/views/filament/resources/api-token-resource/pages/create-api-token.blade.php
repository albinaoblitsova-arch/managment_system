<x-filament-panels::page>
    @if($this->plainTextToken)
        <div class="rounded-xl bg-success-50 p-6 dark:bg-success-400/10">
            <div class="flex items-start gap-4">
                <div class="flex-shrink-0">
                    <x-heroicon-o-check-circle class="h-6 w-6 text-success-500" />
                </div>
                <div class="flex-1">
                    <h3 class="text-base font-semibold text-success-800 dark:text-success-400">
                        Token Created Successfully
                    </h3>
                    <p class="mt-2 text-sm text-success-700 dark:text-success-300">
                        Copy this token now. You won't be able to see it again!
                    </p>
                    <div class="mt-4">
                        <div class="flex items-center gap-2">
                            <code class="flex-1 rounded-lg bg-gray-100 px-3 py-2 font-mono text-sm dark:bg-gray-800 break-all">
                                {{ $this->plainTextToken }}
                            </code>
                            <x-filament::button
                                color="gray"
                                size="sm"
                                x-on:click="window.navigator.clipboard.writeText(@js($this->plainTextToken)); $dispatch('notify', {title: 'Copied to clipboard!', icon: 'success'})"
                            >
                                <x-heroicon-m-clipboard class="h-4 w-4" />
                            </x-filament::button>
                        </div>
                    </div>
                    <div class="mt-4">
                        <x-filament::button
                            :href="$this->getResource()::getUrl('index')"
                            tag="a"
                        >
                            Back to Token List
                        </x-filament::button>
                    </div>
                </div>
            </div>
        </div>
    @else
        <x-filament-panels::form wire:submit="create">
            {{ $this->form }}

            <x-filament-panels::form.actions
                :actions="$this->getFormActions()"
            />
        </x-filament-panels::form>
    @endif
</x-filament-panels::page>
