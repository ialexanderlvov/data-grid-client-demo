import { createContext, useContext } from 'react';

import type { NavigationMode } from '../DataGrid/DataGridBody/hooks/useKeyboardNavigation';
import type { GroupedColumnMode } from '../DataGrid/DataGrid/DataGrid.props';
import type { FitToWidthMode } from '../DataGrid/DataGrid/hooks/useFitToWidth';

// Re-export so the settings layer becomes a single import site for
// callers that only consume settings (settings panel, per-page
// defaults). The library itself stays the source of truth for the
// underlying unions.
export type { FitToWidthMode, GroupedColumnMode, NavigationMode };

/**
 * Per-grid settings managed by `<DataGridSettingsProvider/>` and
 * surfaced to consumers via `useDataGridSettings()`. Mirrors the
 * top-level options accepted by `useDataGrid()` so a page can spread
 * `settings` straight into the hook.
 */
export type DataGridSettings = {
	enableColumnPinning: boolean;
	enableColumnResizing: boolean;
	enableHiding: boolean;
	enableColumnDragDrop: boolean;
	enableSorting: boolean;
	enableRowSelection: boolean;
	enableFilters: boolean;
	enableExpanding: boolean;
	enableGrouping: boolean;
	enableEditing: boolean;
	enableKeyboardNavigation: boolean;
	defaultNavigationMode: NavigationMode;
	groupedColumnMode: GroupedColumnMode;
	fitToWidth: boolean;
	fitToWidthMode: FitToWidthMode;
	enableRowVirtualization: boolean;
	enableDynamicRowHeights: boolean;
	estimateRowHeight: number;
	rowOverscan: number;
	reachBottomThreshold: number;
};

/** Baseline settings used when a page has no localStorage entry and
 *  no per-page override. Every flag defaults to `false`; the panel
 *  + the page-defaults map layer on top of these. */
export const DEFAULT_SETTINGS: DataGridSettings = {
	enableColumnPinning: false,
	enableColumnResizing: false,
	enableHiding: false,
	enableColumnDragDrop: false,
	enableSorting: false,
	enableRowSelection: false,
	enableFilters: false,
	enableExpanding: false,
	enableGrouping: false,
	enableEditing: false,
	enableKeyboardNavigation: false,
	defaultNavigationMode: 'cell',
	groupedColumnMode: 'reorder',
	fitToWidth: false,
	fitToWidthMode: 'scale',
	enableRowVirtualization: false,
	enableDynamicRowHeights: false,
	estimateRowHeight: 40,
	rowOverscan: 8,
	reachBottomThreshold: 200,
};

/**
 * localStorage namespace prefix. Bumped to `v2` after the
 * row-virtualization rename (`virtualized` / `overscan` /
 * `dynamicRowHeights` → `enableRowVirtualization` / `rowOverscan` /
 * `enableDynamicRowHeights`). v1 entries have a different shape;
 * isolating the namespace prevents a stale `virtualized` key from
 * being deserialised into the new schema.
 */
export const STORAGE_PREFIX = 'data-grid-settings-v2:';

/** Compose the full localStorage key from a per-page identifier. */
export const storageKey = (pageKey: string) => STORAGE_PREFIX + pageKey;

/** Read the persisted settings for `pageKey`. Returns an empty
 *  partial when nothing is stored, when running on the server, or
 *  when the entry can't be parsed. */
export const loadStoredSettings = (pageKey: string): Partial<DataGridSettings> => {
	if (typeof window === 'undefined') return {};
	try {
		const raw = window.localStorage.getItem(storageKey(pageKey));
		if (!raw) return {};
		return JSON.parse(raw) as Partial<DataGridSettings>;
	} catch {
		return {};
	}
};

/** Persist the current settings for `pageKey`. Swallows quota /
 *  disabled-storage errors silently — the panel is purely a
 *  convenience and shouldn't crash the grid. */
export const saveStoredSettings = (pageKey: string, settings: DataGridSettings) => {
	try {
		window.localStorage.setItem(storageKey(pageKey), JSON.stringify(settings));
	} catch {
		// quota / disabled — silently ignore.
	}
};

/** Remove the persisted entry for `pageKey`. Used by the Reset
 *  affordance in the settings panel. */
export const removeStoredSettings = (pageKey: string) => {
	try {
		window.localStorage.removeItem(storageKey(pageKey));
	} catch {
		// quota / disabled — silently ignore.
	}
};

/** Value exposed through `DataGridSettingsContext`. */
export type DataGridSettingsContextValue = {
	pageKey: string;
	settings: DataGridSettings;
	defaults: DataGridSettings;
	/** Whether `settings` diverges from `defaults` on at least one
	 *  field. Drives the "Reset" button's enabled state. */
	isModified: boolean;
	setSetting: <K extends keyof DataGridSettings>(key: K, value: DataGridSettings[K]) => void;
	resetSettings: () => void;
};

export const DataGridSettingsContext = createContext<DataGridSettingsContextValue | null>(null);

/** Read the settings context, or `null` when no provider is mounted. */
export const useDataGridSettings = () => useContext(DataGridSettingsContext);

/**
 * Strict variant — throws when the provider is missing. Use this
 * from the settings panel and pages that can't function without
 * settings present; use the lenient `useDataGridSettings()` from
 * components that should degrade gracefully.
 */
export const useDataGridSettingsRequired = () => {
	const ctx = useContext(DataGridSettingsContext);
	if (!ctx) {
		throw new Error('useDataGridSettingsRequired must be used inside <DataGridSettingsProvider />');
	}
	return ctx;
};
