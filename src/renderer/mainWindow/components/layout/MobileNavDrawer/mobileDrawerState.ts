import { atom, getDefaultStore } from 'jotai';

export const mobileDrawerOpenAtom = atom(false);

const store = getDefaultStore();

export function openMobileDrawer(): void {
    store.set(mobileDrawerOpenAtom, true);
}

export function closeMobileDrawer(): void {
    store.set(mobileDrawerOpenAtom, false);
}
