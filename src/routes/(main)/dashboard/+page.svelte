<script lang="ts">
	import { goto } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import {
		Users,
		UserCheck,
		UserX,
		UserMinus,
		DollarSign,
		TrendingUp,
		MapPin,
		Hash,
		UserCircle,
		OctagonX,
		SmilePlus,
		IndianRupee,
		TriangleAlert
	} from '@lucide/svelte';
	import { formatString } from '$lib/utilities/stringUtils';
	import { formatMemberDisplay } from '$lib/utilities/memberId';
	import dashboardApi from '$lib/endpoints/dashboardApi';

	// State
	let isLoading = $state(true);
	let dashboardData = $state({
		members: {
			total: 0,
			active: 0,
			deceased: 0,
			retired: 0,
			removed: 0
		},
		financial: {
			totalCollected: 0,
			pending: 0,
			target: 0
		},
		demographics: {
			male: 0,
			female: 0,
			other: 0,
			topSurnames: [] as { surname: string; count: number }[],
			topDistricts: [] as { name: string; count: number }[]
		},
		outstanding: {
			highest: [] as {
				full_name: string;
				outstanding_amount: number;
				_id: string;
				member_id_num?: number;
			}[],
			lowest: [] as {
				full_name: string;
				outstanding_amount: number;
				_id: string;
				member_id_num?: number;
			}[]
		}
	});

	// Fetch dashboard data
	onMount(async () => {
		try {
			const res = await dashboardApi.getDashboardStats();
			// console.log('res', res);

			// let uniqueSurnames: Record<string, number> = {};

			// $memberListStore.members.forEach((user) => {
			// 	dashboardData.members.total += 1;

			// 	const sName = user.surname.toLowerCase().trim();

			// 	// if (uniqueSurnames[sName]) {
			// 	// 	uniqueSurnames[sName] += 1;
			// 	// } else {
			// 	// 	uniqueSurnames[sName] = 1;
			// 	// }

			// 	// Status counts
			// 	// if (user.status === 'active') {
			// 	// 	dashboardData.members.active += 1;
			// 	// } else if (user.status === 'dead') {
			// 	// 	dashboardData.members.deceased += 1;
			// 	// } else if (user.status === 'cancelled') {
			// 	// 	dashboardData.members.cancelled += 1;
			// 	// } else if (user.status === 'inactive') {
			// 	// 	dashboardData.members.inactive += 1;
			// 	// }

			// 	if (user.gender === 'male') {
			// 		dashboardData.demographics.male += 1;
			// 	} else if (user.status === 'female') {
			// 		dashboardData.demographics.female += 1;
			// 	} else {
			// 		dashboardData.demographics.other += 1;
			// 	}
			// });

			// let surnameList = Object.keys(uniqueSurnames)
			// 	.map((s) => {
			// 		return { name: formatString(s, ['capitalize-first']), count: uniqueSurnames[s] };
			// 	})
			// 	.sort((a, b) => b.count - a.count)
			// 	.slice(0, 5);

			// Mock data
			dashboardData = {
				members: {
					total: res.totalUsers,
					active: res.totalActiveUsers,
					deceased: res.deceasedUsers,
					retired: res.retiredUsers,
					removed: res.removedUsers
				},
				financial: {
					totalCollected: res.totalAmountCollected,
					pending: res.totalAmountToCollect - res.totalAmountCollected,
					target: res.totalAmountToCollect
				},
				demographics: {
					male: dashboardData.demographics.male,
					female: dashboardData.demographics.female,
					other: dashboardData.demographics.other,
					topSurnames: res.surnames,
					topDistricts: [
						{ name: 'Ahmedabad', count: 320 },
						{ name: 'Surat', count: 280 },
						{ name: 'Vadodara', count: 210 },
						{ name: 'Rajkot', count: 180 },
						{ name: 'Bhavnagar', count: 145 }
					]
				},
				outstanding: {
					highest: res.outstanding.highest,
					lowest: res.outstanding.lowest
				}
			};

			isLoading = false;
		} catch (error) {
			console.error('Failed to fetch dashboard data:', error);
			isLoading = false;
		}
	});

	// Navigate to members page with filter
	function navigateToMembers(filter?: string) {
		if (filter) {
			goto(`/members?filter=${filter}`);
		} else {
			goto('/members');
		}
	}

	// Format currency
	function formatCurrency(amount: number): string {
		return new Intl.NumberFormat('en-IN', {
			style: 'currency',
			currency: 'INR',
			maximumFractionDigits: 0
		}).format(amount);
	}

	// Calculate percentage
	function calculatePercentage(value: number, total: number): number {
		return total > 0 ? Math.round((value / total) * 100) : 0;
	}

	// Collection (msy_contribution) — yearly / monthly / daily, click a bar to zoom in
	type CollectionView = 'yearly' | 'monthly' | 'daily';
	const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
	const VIEWS: CollectionView[] = ['yearly', 'monthly', 'daily'];
	const PAYMENT_TYPES = [
		{ value: 'msy_contribution', label: 'MSY Contribution' },
		{ value: 'membership_fee', label: 'Membership Fee' }
	];
	let collectionTypes = $state<string[]>(['msy_contribution']);

	// At least one type stays ticked: the last one can't be unticked
	function toggleCollectionType(type: string) {
		if (collectionTypes.includes(type)) {
			if (collectionTypes.length > 1) collectionTypes = collectionTypes.filter((t) => t !== type);
		} else {
			collectionTypes = [...collectionTypes, type];
		}
	}

	const thisYear = new Date().getFullYear();
	const thisMonth = new Date().getMonth() + 1;

	let collectionView = $state<CollectionView>('yearly');
	let collectionYear = $state(thisYear);
	let collectionMonth = $state(thisMonth);
	let collectionFirstYear = $state(thisYear); // year of the first payment, from the API
	let collectionLoading = $state(false);
	let collectionError = $state('');
	let collection = $state<{ total: number; rows: { key: number; amount: number }[] }>({
		total: 0,
		rows: []
	});

	const collectionMax = $derived(Math.max(0, ...collection.rows.map((r) => r.amount)));
	const yearlyPeriod = $derived(
		collection.rows.length
			? `${collection.rows[0].key} – ${collection.rows[collection.rows.length - 1].key}`
			: 'All years'
	);

	// Dropdown options: first payment year till now (newest first); no future months
	const yearOptions = $derived(
		Array.from({ length: thisYear - collectionFirstYear + 1 }, (_, i) => thisYear - i)
	);
	const monthOptions = $derived(
		Array.from({ length: collectionYear === thisYear ? thisMonth : 12 }, (_, i) => i + 1)
	);

	function isFutureMonth(month: number): boolean {
		return collectionYear === thisYear && month > thisMonth;
	}

	// Changing the year must not leave a future month selected
	function setCollectionYear(year: number) {
		collectionYear = year;
		if (isFutureMonth(collectionMonth)) collectionMonth = thisMonth;
	}

	function collectionLabel(key: number): string {
		return collectionView === 'monthly' ? MONTHS[key - 1] : String(key);
	}

	// Short value for the top of a bar: 12K, 1.2L, 3.4Cr
	function formatCompact(amount: number): string {
		return new Intl.NumberFormat('en-IN', { notation: 'compact', maximumFractionDigits: 1 }).format(
			amount
		);
	}

	// Zoom in one step: year -> its months, month -> its days
	function zoomIn(key: number) {
		if (collectionView === 'yearly') {
			setCollectionYear(key);
			collectionView = 'monthly';
		} else if (collectionView === 'monthly') {
			collectionMonth = key;
			collectionView = 'daily';
		}
	}

	$effect(() => {
		const params = {
			view: collectionView,
			year: collectionView === 'yearly' ? undefined : collectionYear,
			month: collectionView === 'daily' ? collectionMonth : undefined,
			types: collectionTypes.join(',')
		};
		let stale = false; // ignore an older response if the view changed meanwhile
		collectionLoading = true;
		collectionError = '';
		dashboardApi
			.getCollection(params)
			.then((res) => {
				if (stale) return;
				collection = res.data;
				collectionFirstYear = res.data.firstYear ?? thisYear;
			})
			.catch((error) => {
				if (stale) return;
				console.error('Failed to fetch collection:', error);
				collectionError = 'Failed to load collection';
			})
			.finally(() => {
				if (!stale) collectionLoading = false;
			});
		return () => (stale = true);
	});

	// Scroll the bar chart so the latest bar up to today (this year / this month / today)
	// sits at the right edge; future months and days stay off to the right
	let chartScroller = $state<HTMLDivElement>();
	$effect(() => {
		const el = chartScroller;
		const rows = collection.rows;
		if (!el || !rows.length) return;
		const now = new Date();
		let target = rows[rows.length - 1].key;
		if (collectionView === 'monthly' && collectionYear === thisYear) target = thisMonth;
		if (collectionView === 'daily' && collectionYear === thisYear && collectionMonth === thisMonth)
			target = now.getDate();
		const index = Math.max(0, rows.findIndex((r) => r.key === target));
		tick().then(() => {
			const bar = el.querySelectorAll<HTMLElement>('button')[index];
			if (!bar) return;
			el.scrollTo({ left: bar.offsetLeft + bar.offsetWidth - el.clientWidth + 8 });
		});
	});

	// Financial progress percentage
	const collectionProgress = $derived(
		calculatePercentage(dashboardData.financial.totalCollected, dashboardData.financial.target)
	);
</script>

{#if isLoading}
	<div class="flex min-h-[60vh] items-center justify-center">
		<div class="text-center">
			<div
				class="inline-block h-12 w-12 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
			></div>
			<p class="mt-4 text-gray-600">Loading dashboard...</p>
		</div>
	</div>
{:else}
	<div class="space-y-4">
		<!-- Member Statistics: one compact strip -->
		<div>
			<h2 class="mb-3 text-lg font-semibold text-gray-900">Members</h2>
			<div
				class="grid grid-cols-2 divide-gray-100 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm sm:grid-cols-3 lg:grid-cols-5 lg:divide-x"
			>
				{#each [
					{ label: 'Total', value: dashboardData.members.total, filter: undefined, icon: Users, color: 'text-blue-600 bg-blue-50' },
					{ label: 'Active', value: dashboardData.members.active, filter: 'active', icon: UserCheck, color: 'text-green-600 bg-green-50' },
					{ label: 'Deceased', value: dashboardData.members.deceased, filter: 'dead', icon: UserX, color: 'text-red-600 bg-red-50' },
					{ label: 'Voluntary Retired', value: dashboardData.members.retired, filter: 'voluntary-retired', icon: UserMinus, color: 'text-orange-600 bg-orange-50' },
					{ label: 'Removed', value: dashboardData.members.removed, filter: 'removed', icon: UserCircle, color: 'text-gray-600 bg-gray-100' }
				] as stat}
					{@const Icon = stat.icon}
					<button
						type="button"
						onclick={() => navigateToMembers(stat.filter)}
						class="flex items-center gap-3 px-4 py-3 text-left transition-colors hover:bg-gray-50"
					>
						<span class="rounded-lg p-2 {stat.color}">
							<Icon class="h-4 w-4" />
						</span>
						<span class="min-w-0">
							<span class="block truncate text-xs font-medium text-gray-500">{stat.label}</span>
							<span class="block text-lg leading-tight font-bold text-gray-900">
								{stat.value.toLocaleString()}
								{#if stat.filter === 'active'}
									<span class="ml-1 text-xs font-medium text-green-600">
										{calculatePercentage(stat.value, dashboardData.members.total)}%
									</span>
								{/if}
							</span>
						</span>
					</button>
				{/each}
			</div>
		</div>

		<!-- Total Collected -->
		<!-- Hidden for now: does not match the yearly collection total
		<div class="rounded-xl border border-gray-200 bg-white p-4">
			<div class="mb-3 flex items-center justify-between">
				<div class="rounded-lg bg-green-100 p-2">
					<IndianRupee class="h-5 w-5 text-green-600" />
				</div>
			</div>
			<p class="mb-1 text-sm font-medium text-gray-600">Total Collected</p>
			<p class="text-2xl font-bold text-gray-900">
				{formatCurrency(dashboardData.financial.totalCollected)}
			</p>
			<p class="mt-2 text-xs text-gray-500">Till date</p>
		</div> -->

		<!-- Collection Progress -->
		<!-- Hidden for now: does not match the yearly collection total
		<div class="rounded-xl border border-gray-200 bg-white p-4">
			<p class="mb-3 text-sm font-medium text-gray-600">Collection Progress</p>
			<div class="mb-4">
				<div class="mb-2 flex items-center justify-between">
					<span class="text-2xl font-bold text-gray-900">{collectionProgress}%</span>
					<span class="text-sm text-gray-600"
						>of {formatCurrency(dashboardData.financial.target)}</span
					>
				</div>
				<div class="h-3 w-full rounded-full bg-gray-200">
					<div
						class="h-3 rounded-full bg-gradient-to-r from-green-500 to-green-600 transition-all duration-500"
						style="width: {collectionProgress}%"
					></div>
				</div>
			</div>
			<p class="text-xs text-gray-500">Target achievement</p>
		</div> -->
		<!-- Collection (MSY Contribution) -->
		<div>
			<h2 class="mb-3 text-lg font-semibold text-gray-900">Collection</h2>
			<!-- Pending Amount -->
			<div
				class="mb-3 flex items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 shadow-sm"
			>
				<span class="rounded-lg bg-orange-50 p-2 text-orange-600">
					<TriangleAlert class="h-4 w-4" />
				</span>
				<span class="min-w-0 flex-1">
					<span class="block text-xs font-medium text-gray-500">Pending Collection</span>
					<span class="block text-xs text-gray-400">Remaining to collect</span>
				</span>
				<span class="text-lg font-bold text-gray-900">
					{formatCurrency(dashboardData.financial.pending)}
				</span>
			</div>
			<div class="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
				<!-- Header: total + view switch -->
				<div class="mb-6 flex flex-wrap items-start justify-between gap-4">
					<div>
						<div
							class="flex items-center gap-1.5 text-xs font-semibold tracking-wide text-gray-500 uppercase"
						>
							<span>Collection ·</span>
							{#if collectionView === 'yearly'}
								<span>{yearlyPeriod}</span>
							{:else}
								{#if collectionView === 'daily'}
									<select
										value={collectionMonth}
										onchange={(e) => (collectionMonth = Number(e.currentTarget.value))}
										class="cursor-pointer rounded-md border border-gray-200 bg-gray-50 py-0.5 pr-6 pl-2 text-xs font-semibold text-gray-700 uppercase hover:bg-gray-100 focus:border-blue-400 focus:ring-0"
									>
										{#each monthOptions as m}
											<option value={m}>{MONTHS[m - 1]}</option>
										{/each}
									</select>
								{/if}
								<select
									value={collectionYear}
									onchange={(e) => setCollectionYear(Number(e.currentTarget.value))}
									class="cursor-pointer rounded-md border border-gray-200 bg-gray-50 py-0.5 pr-6 pl-2 text-xs font-semibold text-gray-700 hover:bg-gray-100 focus:border-blue-400 focus:ring-0"
								>
									{#each yearOptions as y}
										<option value={y}>{y}</option>
									{/each}
								</select>
							{/if}
						</div>
						<p class="mt-1 text-3xl font-bold tracking-tight text-gray-900">
							{formatCurrency(collection.total)}
						</p>
						{#if collectionView !== 'daily'}
							<p class="mt-1 text-xs text-gray-400">Click a bar to see more detail</p>
						{/if}
					</div>
					<div class="flex flex-wrap items-center gap-3">
						<!-- Payment type filter -->
						<div class="flex flex-wrap gap-2">
							{#each PAYMENT_TYPES as t}
								{@const checked = collectionTypes.includes(t.value)}
								{@const locked = checked && collectionTypes.length === 1}
								<label
									class="inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-sm font-medium transition-colors select-none {checked
										? 'border-blue-200 bg-blue-50 text-blue-700'
										: 'border-gray-200 bg-white text-gray-500 hover:bg-gray-50'} {locked
										? 'cursor-not-allowed'
										: 'cursor-pointer'}"
									title={locked ? 'At least one type must be selected' : ''}
								>
									<input
										type="checkbox"
										{checked}
										disabled={locked}
										onchange={() => toggleCollectionType(t.value)}
										class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-0 disabled:opacity-100"
									/>
									{t.label}
								</label>
							{/each}
						</div>
						<div class="inline-flex rounded-xl bg-gray-100 p-1">
							{#each VIEWS as v}
								<button
									type="button"
									onclick={() => (collectionView = v)}
									class="rounded-lg px-4 py-1.5 text-sm font-medium capitalize transition-all {collectionView ===
									v
										? 'bg-white text-gray-900 shadow-sm'
										: 'text-gray-500 hover:text-gray-800'}"
								>
									{v}
								</button>
							{/each}
						</div>
					</div>
				</div>

				{#if collectionError}
					<p class="py-16 text-center text-sm text-red-600">{collectionError}</p>
				{:else}
					<!-- Bar chart -->
					<div class="overflow-x-auto" bind:this={chartScroller}>
						<div
							class="relative transition-opacity {collectionLoading ? 'opacity-40' : ''}"
							style="min-width: {collection.rows.length * 36}px"
						>
							<!-- Grid lines -->
							<div class="pointer-events-none absolute inset-x-0 top-6 bottom-7 flex flex-col justify-between">
								{#each [0, 1, 2, 3] as _}
									<div class="border-t border-dashed border-gray-100"></div>
								{/each}
							</div>

							<div class="relative flex h-72 items-end gap-1.5 pt-6 pb-7">
								{#each collection.rows as row (row.key)}
									<button
										type="button"
										disabled={collectionView === 'daily' ||
											(collectionView === 'monthly' && isFutureMonth(row.key))}
										onclick={() => zoomIn(row.key)}
										title="{collectionLabel(row.key)}: {formatCurrency(row.amount)}"
										class="group relative flex h-full flex-1 flex-col items-center justify-end enabled:cursor-pointer"
									>
										<span
											class="mb-1 text-[11px] font-semibold whitespace-nowrap {row.amount > 0
												? 'text-gray-700'
												: 'text-gray-300'}"
										>
											{formatCompact(row.amount)}
										</span>
										<div
											class="w-full max-w-12 rounded-t-md bg-gradient-to-t from-blue-500 to-indigo-400 transition-all duration-500 group-enabled:group-hover:from-blue-600 group-enabled:group-hover:to-indigo-500"
											style="height: {collectionMax > 0 ? (row.amount / collectionMax) * 100 : 0}%; min-height: 2px"
										></div>
										<span
											class="absolute -bottom-6 text-[11px] font-medium text-gray-500 group-enabled:group-hover:text-gray-900"
										>
											{collectionLabel(row.key)}
										</span>
									</button>
								{/each}
							</div>
						</div>
					</div>
				{/if}
			</div>
		</div>

		<!-- Demographics -->
		<div>
			<h2 class="mb-3 text-lg font-semibold text-gray-900">Demographics</h2>
			<div class="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
				<!-- Most Outstanding -->
				<div class="rounded-xl border border-gray-200 bg-white p-4">
					<div class="mb-3 flex items-center gap-2">
						<OctagonX class="h-5 w-5 text-red-600" />
						<h3 class="text-sm font-semibold text-gray-900">Most Outstanding</h3>
					</div>
					<div class="space-y-3">
						{#each dashboardData.outstanding.highest as user, index}
							<div class="flex items-center justify-between">
								<div class="flex items-center gap-3">
									<span
										class="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600"
									>
										{index + 1}
									</span>
									<a
										href={`/members/view/${user._id}`}
										class="cursor-pointer text-sm font-medium text-gray-900"
										>{formatMemberDisplay(user.full_name, user.member_id_num)}</a
									>
								</div>
								<span class="text-sm font-bold text-red-600">{user.outstanding_amount}</span>
							</div>
						{/each}
					</div>
				</div>

				<!-- Advance Payment -->
				<div class="rounded-xl border border-gray-200 bg-white p-4">
					<div class="mb-3 flex items-center gap-2">
						<SmilePlus class="h-5 w-5 text-green-600" />
						<h3 class="text-sm font-semibold text-gray-900">Advance Payment</h3>
					</div>
					<div class="space-y-3">
						{#each dashboardData.outstanding.lowest as user, index}
							<div class="flex items-center justify-between">
								<div class="flex items-center gap-3">
									<span
										class="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600"
									>
										{index + 1}
									</span>
									<a
										href={`/members/view/${user._id}`}
										class="cursor-pointer text-sm font-medium text-gray-900"
										>{formatMemberDisplay(user.full_name, user.member_id_num)}</a
									>
								</div>
								<span class="text-sm font-bold text-green-600"
									>{Math.abs(user.outstanding_amount)}</span
								>
							</div>
						{/each}
					</div>
				</div>

				<!-- Gender Distribution -->
				<!-- <div class="rounded-xl border border-gray-200 bg-white p-6">
					<h3 class="mb-4 text-sm font-semibold text-gray-900">Gender Distribution</h3>
					<div class="space-y-3">
						<div>
							<div class="mb-1 flex items-center justify-between">
								<span class="text-sm font-medium text-gray-600">Male</span>
								<span class="text-sm font-bold text-gray-900"
									>{dashboardData.demographics.male}</span
								>
							</div>
							<div class="h-2 w-full rounded-full bg-gray-200">
								<div
									class="h-2 rounded-full bg-blue-600"
									style="width: {calculatePercentage(
										dashboardData.demographics.male,
										dashboardData.members.total
									)}%"
								></div>
							</div>
						</div>

						<div>
							<div class="mb-1 flex items-center justify-between">
								<span class="text-sm font-medium text-gray-600">Female</span>
								<span class="text-sm font-bold text-gray-900"
									>{dashboardData.demographics.female}</span
								>
							</div>
							<div class="h-2 w-full rounded-full bg-gray-200">
								<div
									class="h-2 rounded-full bg-pink-600"
									style="width: {calculatePercentage(
										dashboardData.demographics.female,
										dashboardData.members.total
									)}%"
								></div>
							</div>
						</div>

						<div>
							<div class="mb-1 flex items-center justify-between">
								<span class="text-sm font-medium text-gray-600">Other</span>
								<span class="text-sm font-bold text-gray-900"
									>{dashboardData.demographics.other}</span
								>
							</div>
							<div class="h-2 w-full rounded-full bg-gray-200">
								<div
									class="h-2 rounded-full bg-purple-600"
									style="width: {calculatePercentage(
										dashboardData.demographics.other,
										dashboardData.members.total
									)}%"
								></div>
							</div>
						</div>
					</div>
				</div> -->

				<!-- Top Surnames -->
				<div class="rounded-xl border border-gray-200 bg-white p-4">
					<div class="mb-3 flex items-center gap-2">
						<Hash class="h-5 w-5 text-gray-600" />
						<h3 class="text-sm font-semibold text-gray-900">Top Surnames</h3>
					</div>
					<div class="space-y-3">
						{#each dashboardData.demographics.topSurnames as surname, index}
							<div class="flex items-center justify-between">
								<div class="flex items-center gap-3">
									<span
										class="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600"
									>
										{index + 1}
									</span>
									<span class="text-sm font-medium text-gray-900"
										>{formatString(surname.surname, ['capitalize-first'])}</span
									>
								</div>
								<span class="text-sm font-bold text-blue-600">{surname.count}</span>
							</div>
						{/each}
					</div>
				</div>

				<!-- Top Districts -->
				<!-- <div class="rounded-xl border border-gray-200 bg-white p-6">
					<div class="mb-4 flex items-center gap-2">
						<MapPin class="h-5 w-5 text-gray-600" />
						<h3 class="text-sm font-semibold text-gray-900">Top Districts (Mock Data)</h3>
					</div>
					<div class="space-y-3">
						{#each dashboardData.demographics.topDistricts as district, index}
							<div class="flex items-center justify-between">
								<div class="flex items-center gap-3">
									<span
										class="flex h-6 w-6 items-center justify-center rounded-full bg-gray-100 text-xs font-bold text-gray-600"
									>
										{index + 1}
									</span>
									<span class="text-sm font-medium text-gray-900">{district.name}</span>
								</div>
								<span class="text-sm font-bold text-green-600">{district.count}</span>
							</div>
						{/each}
					</div>
				</div> -->
			</div>
		</div>
	</div>
{/if}
