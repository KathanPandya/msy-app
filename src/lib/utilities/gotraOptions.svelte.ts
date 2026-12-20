import optionApi from '$lib/endpoints/optionApi';
import type { Option } from '$lib/types/option';

// Gotras come from the admin-managed "gotra" option list, fetched once and shared by every page.
let items = $state<Option.Item[]>([]);
let request: Promise<void> | null = null;

export function loadGotras(): Promise<void> {
	if (!request) {
		request = optionApi
			.list({ lists: ['gotra'] })
			.then((res) => {
				items = res.options.gotra ?? [];
			})
			.catch(() => {
				// Let the next caller try again.
				request = null;
			});
	}
	return request;
}

const pick = (o: Option.Item, lang?: string) => (lang === 'guj' ? o.label_guj : o.label_en);

// Select options with a disabled placeholder first, as the Select component expects.
export function gotraSelectOptions(lang?: string, placeholder = 'Select gotra') {
	return [{ key: '', label: placeholder }, ...items.map((o) => ({ key: o.key, label: pick(o, lang) }))];
}

export function gotraLabel(key: string | null | undefined, lang?: string): string {
	if (!key) return '-';
	const o = items.find((x) => x.key === key);
	return o ? pick(o, lang) : key.charAt(0).toUpperCase() + key.slice(1);
}
