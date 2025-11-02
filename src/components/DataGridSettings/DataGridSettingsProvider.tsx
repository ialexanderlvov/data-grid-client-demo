import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';

import {
	DataGridSettingsContext,
	DEFAULT_SETTINGS,
	loadStoredSettings,
	removeStoredSettings,
	saveStoredSettings,
	type DataGridSettings,
	type DataGridSettingsContextValue,
} from './DataGridSettingsContext';

type ProviderProps = {
	pageKey: string;
	defaults?: Partial<DataGridSettings>;
	children: ReactNode;
};

/**
 * Per-page settings provider. Mount it with `key={pageKey}` from
 * the consumer so navigating between routes remounts the provider
 * and reloads state from localStorage for the new page.
 *
 * `defaults` is captured once per provider lifetime so the "Reset"
 * affordance always points at a stable baseline. Consumers should
 * pass a stable reference (typically a module-level constant)
 * anyway.
 */
export const DataGridSettingsProvider = ({ pageKey, defaults: pageDefaults, children }: ProviderProps) => {
	// Defaults captured once at mount — see component-level JSDoc.
	// eslint-disable-next-line react-hooks/exhaustive-deps
	const defaults = useMemo<DataGridSettings>(() => ({ ...DEFAULT_SETTINGS, ...pageDefaults }), []);

	const [settings, setSettings] = useState<DataGridSettings>(() => {
		const stored = loadStoredSettings(pageKey);
		return { ...defaults, ...stored };
	});

	useEffect(() => {
		saveStoredSettings(pageKey, settings);
	}, [pageKey, settings]);

	const setSetting = useCallback<DataGridSettingsContextValue['setSetting']>((key, value) => {
		setSettings((prev) => ({ ...prev, [key]: value }));
	}, []);

	const resetSettings = useCallback(() => {
		setSettings(defaults);
		removeStoredSettings(pageKey);
	}, [defaults, pageKey]);

	const isModified = useMemo(() => {
		return (Object.keys(defaults) as Array<keyof DataGridSettings>).some((key) => settings[key] !== defaults[key]);
	}, [settings, defaults]);

	const value = useMemo<DataGridSettingsContextValue>(
		() => ({ pageKey, settings, defaults, isModified, setSetting, resetSettings }),
		[pageKey, settings, defaults, isModified, setSetting, resetSettings],
	);

	return <DataGridSettingsContext.Provider value={value}>{children}</DataGridSettingsContext.Provider>;
};
