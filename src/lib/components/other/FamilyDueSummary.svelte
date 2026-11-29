<script lang="ts">
	import { t } from '$lib/i18n';
	import type { Family } from '$lib/types/family';
	import { formatMemberDisplay } from '$lib/utilities/memberId';

	let {
		lang = undefined,
		amount,
		familyDue = null,
		members = []
	}: {
		lang?: 'guj';
		amount: number;
		familyDue?: Family.Due | null;
		members?: Family.MemberSummary[];
	} = $props();

	const label = $derived.by(() => {
		if (amount > 0) return { value: `₹${amount}`, sub: t(lang, 'toBePaid'), color: 'text-red-700' };
		if (amount < 0)
			return { value: `₹${Math.abs(amount)}`, sub: t(lang, 'inCredit'), color: 'text-green-700' };
		return { value: '₹0', sub: t(lang, 'allSettled'), color: 'text-gray-800' };
	});

	const heading = $derived(amount < 0 ? t(lang, 'creditBalance') : t(lang, 'amountDue'));

	// Shown only when some members were left out of the total.
	const sourceNames = $derived(
		familyDue && !familyDue.from_all_members
			? members
					.filter((m) => familyDue.member_ids.includes(m.id))
					.map((m) => formatMemberDisplay(m.name, m.member_id))
			: []
	);
</script>

<div>
	<div class="flex items-baseline gap-2">
		<p class="text-xs font-medium text-gray-500">{heading}</p>
		<p class="text-xs text-gray-500">{label.sub}</p>
	</div>
	<p class={`mt-0.5 text-2xl font-bold ${label.color}`}>{label.value}</p>
	{#if sourceNames.length}
		<div class="mt-0.5 text-xs text-gray-500">
			<p>{t(lang, 'amountFrom')}:</p>
			{#each sourceNames as name (name)}
				<p>{name}</p>
			{/each}
		</div>
	{/if}
</div>
