import type { KeyboardEvent, KeyboardEventHandler } from 'react';

export const composeHotKeys =
    <T extends HTMLElement>(...handlers: Array<KeyboardEventHandler<T>>) =>
    (event: KeyboardEvent<T>) => {
        handlers.forEach(handler => {
            handler(event);
        });
    };

const hasNoModifiers = <T>(event: KeyboardEvent<T>) =>
    !event.ctrlKey && !event.shiftKey && !event.metaKey;

const hasShiftModifier = <T>(event: KeyboardEvent<T>) =>
    !event.ctrlKey && !event.metaKey && event.shiftKey;
const hasMetaOrCtrlModifier = <T>(event: KeyboardEvent<T>) =>
    !event.shiftKey && (event.metaKey || event.ctrlKey);

type KeyboardEventPredicate = <T extends HTMLElement>(event: KeyboardEvent<T>) => boolean;

const createKeyboardHandler =
    (predicate: KeyboardEventPredicate) =>
    <T extends HTMLElement>(action: (event: KeyboardEvent<T>) => void, prevent = true) =>
    (event: KeyboardEvent<T>) => {
        if (predicate(event)) {
            if (prevent) {
                event.preventDefault();
                event.stopPropagation();
            }
            action(event);
        }
    };

export const enter = createKeyboardHandler(event => event.key === 'Enter' && hasNoModifiers(event));
export const shiftEnter = createKeyboardHandler(
    event => event.key === 'Enter' && hasShiftModifier(event),
);
export const multiPlatformSpecialEnter = createKeyboardHandler(
    event => event.key === 'Enter' && hasMetaOrCtrlModifier(event),
);
/** @public */
export const multiPlatformSpecialBackspace = createKeyboardHandler(
    event => event.key === 'Backspace' && hasMetaOrCtrlModifier(event),
);
export const escape = createKeyboardHandler(
    event => event.key === 'Escape' && hasNoModifiers(event),
);

/** @public */
export const anyExceptEnter = createKeyboardHandler(event => event.key !== 'Enter');

export const metaModifiedKeyLabel = (key: string) =>
    navigator.platform.toUpperCase().includes('MAC') ? `⌘${key}` : `Ctrl+${key}`;
