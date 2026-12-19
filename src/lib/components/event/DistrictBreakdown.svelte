<script lang="ts">
	import eventRegistrationApi from '$lib/endpoints/eventRegistrationApi';
	import type { EventRegistration } from '$lib/types/eventRegistration';
	import { parseRegistrationError } from '$lib/utilities/registrationUtils';
	import { ChevronDown, ChevronRight } from '@lucide/svelte';

	type Props = {
		status: EventRegistration.AdminFilter;
		onOpenRegistration: (id: string) => void;
	};
	let { status, onOpenRegistration }: Props = $props();

	const TOP = 5;

	let groups = $state<EventRegistration.DistrictGroup[]>([]);
	let isLoading = $state(true);
	let error = $state('');
	let showAll = $state(false);
	let showChart = $state(
		typeof localStorage !== 'undefined' ? localStorage.getItem('event_districts_visible') !== '0' : true
	);
	function toggleChart() {
		showChart = !showChart;
		localStorage.setItem('event_districts_visible', showChart ? '1' : '0');
	}
	let openKey = $state<string | null>(null);

	$effect(() => {
		load(status);
	});

	async function load(s: EventRegistration.AdminFilter) {
		isLoading = true;
		error = '';
		try {
			groups = (await eventRegistrationApi.adminDistricts({ params: { status: s } })).data ?? [];
		} catch (err) {
			error = parseRegistrationError(err, 'Could not load district counts.');
		} finally {
			isLoading = false;
		}
	}

	const keyOf = (g: EventRegistration.DistrictGroup) => g.district ?? '__unmatched';
	const nameOf = (g: EventRegistration.DistrictGroup) => g.district ?? 'Unmatched pincode';

	const top = $derived(groups.filter((g) => g.district).slice(0, TOP));
	const max = $derived(Math.max(1, ...top.map((g) => g.members.length)));
</script>

{#if isLoading}
	<div class="h-[132px] animate-pulse rounded-lg border border-gray-200 bg-white"></div>
{:else if error}
	<p class="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
		{error}
	</p>
{:else if groups.length}
	<div class="rounded-lg border border-gray-200 bg-white px-2.5 py-2">
		<div class="flex items-center justify-between">
			<p class="text-[11px] font-medium text-gray-500">Top {TOP} districts by members</p>
			<button
				type="button"
				onclick={toggleChart}
				class="text-xs font-medium text-blue-600 hover:underline"
			>
				{showChart ? 'Hide chart' : 'Show chart'}
			</button>
		</div>

		{#if showChart}
			<div class="mt-1.5">
				<ul class="space-y-1">
					{#each top as g (keyOf(g))}
						<li
							class="flex items-center gap-2 text-xs"
							title="{nameOf(g)}{g.state ? `, ${g.state}` : ''}: {g.members.length} members"
						>
							<span class="w-24 shrink-0 truncate text-gray-700 sm:w-32">{nameOf(g)}</span>
							<span class="h-3 min-w-0 flex-1">
								<span
									class="block h-full rounded-r bg-blue-600"
									style="width: {(g.members.length / max) * 100}%"
								></span>
							</span>
							<span class="w-8 shrink-0 text-right font-medium text-gray-900 tabular-nums"
								>{g.members.length}</span
							>
						</li>
					{/each}
				</ul>

				<button
					type="button"
					onclick={() => (showAll = !showAll)}
					class="mt-1.5 flex items-center gap-1 text-xs font-medium text-blue-600 hover:underline"
				>
					{#if showAll}<ChevronDown class="h-3.5 w-3.5" />{:else}<ChevronRight
							class="h-3.5 w-3.5"
						/>{/if}
					{showAll ? 'Hide all districts' : `Show all districts (${groups.length})`}
				</button>

				{#if showAll}
					<div class="mt-1.5 max-h-72 divide-y divide-gray-100 overflow-y-auto border-t border-gray-100">
						{#each groups as g (keyOf(g))}
							{@const key = keyOf(g)}
							<div>
								<button
									type="button"
									onclick={() => (openKey = openKey === key ? null : key)}
									class="flex w-full items-center gap-1.5 py-1 text-left text-xs hover:bg-gray-50"
								>
									{#if openKey === key}<ChevronDown
											class="h-3.5 w-3.5 shrink-0 text-gray-400"
										/>{:else}<ChevronRight class="h-3.5 w-3.5 shrink-0 text-gray-400" />{/if}
									<span
										class="min-w-0 flex-1 truncate {g.district
											? 'text-gray-900'
											: 'text-amber-700'}"
									>
										{nameOf(g)}{#if g.state}<span class="text-gray-500">, {g.state}</span>{/if}
									</span>
									<span class="shrink-0 font-medium text-gray-900 tabular-nums"
										>{g.members.length}</span
									>
								</button>

								{#if openKey === key}
									<ul class="mb-1 ml-5 divide-y divide-gray-100 rounded border border-gray-100">
										{#each g.members as m (m.id)}
											<li>
												<button
													type="button"
													onclick={() => onOpenRegistration(m.registration_id)}
													class="flex w-full items-center gap-1.5 px-2 py-1 text-left text-[11px] hover:bg-gray-50"
												>
													<span class="min-w-0 flex-1 truncate">
														<span class="font-medium text-gray-900">{m.name}</span>
														{#if m.head_name && m.head_name !== m.name}
															<span class="text-gray-500"> · family of {m.head_name}</span>
														{/if}
													</span>
													<span class="shrink-0 text-gray-500">{m.city} · {m.pincode}</span>
												</button>
											</li>
										{/each}
									</ul>
								{/if}
							</div>
						{/each}
					</div>
				{/if}
			</div>
		{/if}
	</div>
{/if}
