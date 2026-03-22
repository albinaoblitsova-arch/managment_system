import { pipe } from 'fp-ts/function';
import { Lens } from 'monocle-ts';

import { isWithinInterval } from 'date-fns';
import { endOfDay, interval, set, startOfDay } from 'date-fns/fp';

type Settings = {
    isSidebarCollapsed: boolean;
    isAirEnabled: boolean;
    isSnowfallEnabled: boolean;
    isGuildCustomizationEnabled: boolean;
    isTaskModalInitialEstimateEnabled: boolean;
};

export const initialSettings: Settings = {
    isSidebarCollapsed: false,
    isAirEnabled: false,
    isSnowfallEnabled: false,
    isGuildCustomizationEnabled: true,
    isTaskModalInitialEstimateEnabled: false,
};

const createSettingsLens = Lens.fromProp<Settings>();
export const isSidebarCollapsedLens = createSettingsLens('isSidebarCollapsed');
export const isAirEnabledLens = createSettingsLens('isAirEnabled');
export const isSnowfallEnabledLens = createSettingsLens('isSnowfallEnabled');
export const isGuildCustomizationEnabledLens = createSettingsLens('isGuildCustomizationEnabled');
export const isTaskModalInitialEstimateEnabledLens = createSettingsLens(
    'isTaskModalInitialEstimateEnabled',
);

// We want to show snow from December 1 to February 20
export const getIsSnowfallSeason = (currentDate: Date) =>
    !isWithinInterval(
        currentDate,
        interval(
            pipe(currentDate, endOfDay, set({ month: 1, date: 20 })),
            pipe(currentDate, startOfDay, set({ month: 11, date: 1 })),
        ),
    );
