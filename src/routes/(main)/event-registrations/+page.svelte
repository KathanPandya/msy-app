<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '$lib/components/ui/Button.svelte';
	import SearchInput from '$lib/components/ui/SearchInput.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import DistrictBreakdown from '$lib/components/event/DistrictBreakdown.svelte';
	import { APP_CONSTANTS } from '$lib/constants/app-constants';
	import eventRegistrationApi from '$lib/endpoints/eventRegistrationApi';
	import optionApi from '$lib/endpoints/optionApi';
	import type { EventRegistration } from '$lib/types/eventRegistration';
	import { debounce, formatDate } from '$lib/utilities/helperFunc';
	import {
		ADMIN_SOURCE_PILL,
		eventPaymentLabel,
		eventStatusLabel,
		eventStatusPill
	} from '$lib/utilities/eventRegistrationUtils';
	import { formatRupees, fullName, parseRegistrationError } from '$lib/utilities/registrationUtils';
	import { escapeHtml } from '$lib/utilities/ticketUtils';
	import { ChevronLeft, ChevronRight, Download, LayoutGrid, Plus, Rows3 } from '@lucide/svelte';
	import { untrack } from 'svelte';

	const validLimits = APP_CONSTANTS.PAGINATION_OPTIONS.map((o) => Number(o.key)).filter(
		(n) => n <= 100
	);
	const DEFAULT_LIMIT = 30;
	const DEFAULT_FILTER: EventRegistration.AdminFilter = 'all';

	let rows = $state<EventRegistration.AdminListRow[]>([]);
	let counts = $state<Partial<Record<EventRegistration.AdminFilter, number>>>({});
	let summary = $state<EventRegistration.AdminSummary | null>(null);
	let isLoading = $state(true);
	let errorMessage = $state('');

	// At least one stays ticked: both means every form.
	let showPaid = $state(true);
	let showPending = $state(true);
	const statusFilter = $derived<EventRegistration.AdminFilter>(
		showPaid && showPending ? 'all' : showPaid ? 'paid' : 'payment_pending'
	);
	let searchTerm = $state('');
	let currentPage = $state(1);
	let limitPerPage = $state(DEFAULT_LIMIT);
	let totalRows = $state(0);

	const totalPages = $derived(Math.max(1, Math.ceil(totalRows / limitPerPage)));
	const canGoPrevious = $derived(currentPage > 1);
	const canGoNext = $derived(currentPage < totalPages);

	let paginationConfig = $state({
		get limit() {
			return String(limitPerPage);
		},
		set limit(val) {
			limitPerPage = Number(val);
		},
		get canGoNext() {
			return canGoNext;
		},
		get canGoPrevious() {
			return canGoPrevious;
		}
	});

	let density = $state<'comfortable' | 'compact'>(
		(typeof localStorage !== 'undefined' &&
			(localStorage.getItem('app_table_density') as 'comfortable' | 'compact')) ||
			'compact'
	);

	function toggleDensity() {
		density = density === 'comfortable' ? 'compact' : 'comfortable';
		localStorage.setItem('app_table_density', density);
	}

	let lastLoadedSearch: string | null = null;
	$effect(() => {
		const search = page.url.searchParams.toString();
		untrack(() => {
			if (search === lastLoadedSearch) return;
			lastLoadedSearch = search;
			applyStateFromUrl(page.url);
			loadRows();
		});
	});

	function applyStateFromUrl(url: URL) {
		const sp = url.searchParams;
		const status = sp.get('status');
		showPaid = status !== 'payment_pending';
		showPending = status !== 'paid';
		searchTerm = sp.get('search') ?? '';
		currentPage = Math.max(1, Number(sp.get('page')) || 1);
		const lim = Number(sp.get('limit'));
		limitPerPage = validLimits.includes(lim) ? lim : DEFAULT_LIMIT;
	}

	function syncUrl() {
		const sp = new URLSearchParams();
		if (statusFilter !== DEFAULT_FILTER) sp.set('status', statusFilter);
		if (searchTerm.trim()) sp.set('search', searchTerm.trim());
		if (currentPage > 1) sp.set('page', String(currentPage));
		if (limitPerPage !== DEFAULT_LIMIT) sp.set('limit', String(limitPerPage));

		const search = sp.toString();
		lastLoadedSearch = search;
		goto(search ? '?' + search : page.url.pathname, {
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
		loadRows();
	}

	let requestSeq = 0;

	async function loadRows() {
		const seq = ++requestSeq;
		isLoading = true;
		errorMessage = '';
		try {
			const res = await eventRegistrationApi.adminList({
				params: {
					status: statusFilter,
					search: searchTerm.trim() || undefined,
					page: currentPage,
					limit: limitPerPage
				}
			});
			if (seq !== requestSeq) return;
			rows = res.data ?? [];
			counts = res.counts ?? {};
			summary = res.summary ?? null;
			totalRows = res.total ?? rows.length;
		} catch (err) {
			if (seq !== requestSeq) return;
			rows = [];
			totalRows = 0;
			errorMessage = parseRegistrationError(err, 'Could not load event registrations.');
		} finally {
			if (seq === requestSeq) isLoading = false;
		}
	}

	function applyFilters() {
		currentPage = 1;
		syncUrl();
	}

	const debouncedSearch = debounce(applyFilters, 300);

	function goToPage(next: number) {
		if (next < 1 || next > totalPages) return;
		currentPage = next;
		syncUrl();
	}

	function onLimitChange(value: string) {
		limitPerPage = Math.min(Number(value), 100);
		applyFilters();
	}

	function openRegistration(id: string) {
		goto('/event-registrations/' + id, {
			state: { returnTo: page.url.pathname + page.url.search }
		});
	}

	// --- CSV export: one row per member, for the ticked statuses + search ---

	let isExporting = $state(false);
	let readyFile = $state<File | null>(null);

	const isSafari =
		typeof navigator !== 'undefined' &&
		/^((?!chrome|android|crios|fxios).)*safari/i.test(navigator.userAgent);

	function csvEscape(value: unknown): string {
		const str = String(value ?? '');
		return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
	}

	function triggerDownload(file: File) {
		const objUrl = URL.createObjectURL(file);
		const link = document.createElement('a');
		link.href = objUrl;
		link.download = file.name;
		document.body.appendChild(link);
		link.click();
		link.remove();
		setTimeout(() => URL.revokeObjectURL(objUrl), 30000);
	}

	// Safari previews CSVs instead of saving; a second tap hands the file to the Share sheet.
	async function saveReadyFile() {
		if (!readyFile) return;
		const file = readyFile;
		readyFile = null;
		if (navigator.canShare?.({ files: [file] })) {
			try {
				await navigator.share({ files: [file] });
			} catch (err: any) {
				if (err?.name !== 'AbortError') triggerDownload(file);
			}
		} else {
			triggerDownload(file);
		}
	}

	async function exportCsv() {
		if (readyFile) return saveReadyFile();
		isExporting = true;
		errorMessage = '';
		try {
			const [exportRes, optionRes] = await Promise.all([
				eventRegistrationApi.adminExport({
					params: {
						status: statusFilter,
						search: searchTerm.trim() || undefined
					}
				}),
				optionApi.list({ lists: ['relation', 'profession', 'gotra'] }).catch(() => null)
			]);
			const options = optionRes?.options ?? {};
			const label = (list: string, key: string | null) =>
				(key && options[list]?.find((o) => o.key === key)?.label_en) || key || '';

			const header = [
				'Registration ID',
				'Head of family',
				'Member',
				'Relation',
				'Date of birth',
				'Profession',
				'Mobile',
				'WhatsApp',
				'Email',
				'Address',
				'City',
				'Pincode',
				'Gotra',
				'Native place',
				'Fee',
				'Status',
				'Source',
				'Payment mode',
				'Complimentary note',
				'Paid on',
				'Checked in'
			];
			const lines = (exportRes.data ?? []).map((m) => [
				m.registration_id,
				m.head_name,
				fullName(m),
				m.is_head ? 'Self' : label('relation', m.relation),
				formatDate(m.date_of_birth),
				label('profession', m.profession),
				m.mobile,
				m.whatsapp,
				m.email ?? '',
				m.address,
				m.city,
				m.pincode,
				label('gotra', m.gotra),
				m.native_place,
				m.fee,
				eventStatusLabel(m.registration_status, m.payment_mode),
				m.source === 'admin' ? 'Admin' : 'Online',
				eventPaymentLabel(m.source, m.payment_mode),
				m.complimentary_note ?? '',
				m.paid_at ? formatDate(m.paid_at) : '',
				m.checked_in_at ? formatDate(m.checked_in_at) : ''
			]);
			const csv = [header, ...lines].map((r) => r.map(csvEscape).join(',')).join('\n');

			const today = new Date();
			const dd = String(today.getDate()).padStart(2, '0');
			const mm = String(today.getMonth() + 1).padStart(2, '0');
			// BOM so Excel reads Gujarati names as UTF-8.
			const file = new File(
				['﻿' + csv],
				`Event-Registrations_${dd}-${mm}-${today.getFullYear()}.csv`,
				{ type: 'text/csv;charset=utf-8' }
			);
			if (isSafari) readyFile = file;
			else triggerDownload(file);
		} catch (err) {
			errorMessage = parseRegistrationError(err, 'Could not export registrations.');
		} finally {
			isExporting = false;
		}
	}

	const statusChecks = $derived([
		{ label: 'Paid', count: counts.paid, checked: showPaid, set: (v: boolean) => (showPaid = v) },
		{
			label: 'Pending',
			count: counts.payment_pending,
			checked: showPending,
			set: (v: boolean) => (showPending = v)
		}
	]);

	const stats = $derived<{ label: string; value: string; sub?: string }[]>(
		summary
			? [
					...(showPaid
						? [
								{
									label: 'Paid families',
									value: summary.paid_families.toLocaleString('en-IN'),
									sub: `${summary.paid_members.toLocaleString('en-IN')} members`
								},
								{
									label: 'Collected',
									value: formatRupees(summary.amount_collected),
									sub: `Razorpay ${formatRupees(summary.razorpay_amount)} · QR ${formatRupees(summary.qr_amount)} · Cash ${formatRupees(summary.cash_amount)}`
								}
							]
						: []),
					...(showPending
						? [
								{
									label: 'Pending',
									value: `${summary.pending_members.toLocaleString('en-IN')} members`
								}
							]
						: [])
				]
			: []
	);

	const columns = [
		{ key: 'name', label: 'Head of family', width: 200 },
		{ key: 'mobile', label: 'Mobile', width: 120 },
		{ key: 'city', label: 'City', width: 130 },
		{ key: 'members', label: 'Members', align: 'right' as const, width: 90 },
		{ key: 'checkedIn', label: 'Checked in', align: 'right' as const, width: 100 },
		{ key: 'amount', label: 'Amount', align: 'right' as const, width: 100 },
		{
			key: 'status',
			label: 'Status',
			width: 140,
			render: (
				value: EventRegistration.Status,
				row: {
					source: EventRegistration.Source;
					paymentMode: EventRegistration.AdminPaymentMode | null;
				}
			) =>
				'<span class="' +
				eventStatusPill(value, row.paymentMode) +
				'">' +
				escapeHtml(eventStatusLabel(value, row.paymentMode)) +
				'</span>' +
				(row.source === 'admin' ? ' <span class="' + ADMIN_SOURCE_PILL + '">Admin</span>' : '')
		},
		{ key: 'date', label: 'Paid / created on', width: 130 }
	];

	const tableData = $derived(
		rows.map((r) => ({
			_id: r.id,
			name: r.head?.name || '-',
			mobile: r.head?.mobile || '-',
			city: r.head?.city || '-',
			members: r.member_count,
			checkedIn: `${r.checked_in_count} / ${r.member_count}`,
			amount: formatRupees(r.total_amount),
			status: r.status,
			source: r.source,
			paymentMode: r.payment_mode ?? null,
			date: formatDate(r.paid_at || r.created_at),
			raw: r
		}))
	);

	const rangeStart = $derived(rows.length ? (currentPage - 1) * limitPerPage + 1 : 0);
	const rangeEnd = $derived((currentPage - 1) * limitPerPage + rows.length);
</script>

<div class="flex h-full flex-col">
	<div class="mb-1.5 flex-shrink-0 space-y-1.5">
		{#if stats.length}
			<div class="grid gap-1.5 {stats.length > 2 ? 'grid-cols-3' : 'grid-cols-2'}">
				{#each stats as stat (stat.label)}
					<div class="rounded-lg border border-gray-200 bg-white px-2.5 py-1.5">
						<p class="text-[11px] font-medium text-gray-500">{stat.label}</p>
						<p class="text-sm font-semibold text-gray-900">{stat.value}</p>
						{#if stat.sub}<p class="text-[11px] text-gray-500">{stat.sub}</p>{/if}
					</div>
				{/each}
			</div>
		{/if}

		<DistrictBreakdown
			status={statusFilter}
			onOpenRegistration={openRegistration}
		/>

		<div class="flex items-center gap-2">
			<div class="min-w-0 flex-1 sm:max-w-[315px] sm:flex-none">
				<SearchInput
					id="event-registration-search"
					bind:value={searchTerm}
					placeholder="Search name, mobile or city…"
					oninput={() => debouncedSearch()}
				/>
			</div>
			<div class="ml-auto flex items-center gap-1">
				<Button size="sm" onclick={() => goto('/event-registrations/new')}>
					<span class="flex items-center gap-1.5">
						<Plus class="h-4 w-4" />
						<span class="hidden sm:inline">Add Registration</span>
						<span class="sm:hidden">Add</span>
					</span>
				</Button>
				<button
					type="button"
					class="btn-ghost inline-flex items-center gap-1.5 rounded-md p-2 text-xs font-medium"
					title={readyFile ? 'Save CSV' : 'Download CSV'}
					aria-label="Download"
					onclick={exportCsv}
					disabled={isExporting || (!readyFile && totalRows === 0)}
				>
					<Download class="h-4 w-4" />
					{#if isExporting}
						<span>Exporting…</span>
					{:else if readyFile}
						<span>Save CSV</span>
					{/if}
				</button>
			</div>
		</div>

		<!-- Status checkboxes share the range row: no extra row on mobile. -->
		<div class="flex items-center gap-3 px-1">
			{#if !isLoading && rows.length > 0}
				<p class="text-xs text-gray-700 sm:text-sm">
					{rangeStart}–{rangeEnd} of {totalRows.toLocaleString()}
				</p>
			{/if}
			<div class="ml-auto flex items-center gap-3">
				{#each statusChecks as check (check.label)}
					<label class="flex shrink-0 items-center gap-1.5 text-xs font-medium text-gray-700">
						<input
							type="checkbox"
							checked={check.checked}
							onchange={(e) => {
								check.set(e.currentTarget.checked);
								applyFilters();
							}}
							disabled={check.checked && !(showPaid && showPending)}
							class="size-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500 sm:size-4"
						/>
						{check.count ? `${check.label} (${check.count})` : check.label}
					</label>
				{/each}
			</div>
			{#if !isLoading && rows.length > 0}
				<button
					type="button"
					onclick={toggleDensity}
					title={density === 'comfortable'
						? 'Switch to compact view'
						: 'Switch to comfortable view'}
					class="hidden items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50 sm:flex"
				>
					{#if density === 'comfortable'}
						<Rows3 class="h-3.5 w-3.5" />
						<span>Compact</span>
					{:else}
						<LayoutGrid class="h-3.5 w-3.5" />
						<span>Comfortable</span>
					{/if}
				</button>
			{/if}
		</div>

		{#if errorMessage}
			<p class="rounded-md border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs text-red-700">
				{errorMessage}
			</p>
		{/if}
	</div>

	<div class="min-h-0 flex-1">
		{#if isLoading}
			<div
				class="flex h-full items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm"
			>
				<div class="text-center">
					<div
						class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
					></div>
					<p class="mt-2 text-sm text-gray-600">Loading registrations...</p>
				</div>
			</div>
		{:else if rows.length === 0}
			<div
				class="flex h-full flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
			>
				<h3 class="text-sm font-medium text-gray-900">No registrations found</h3>
				<p class="mt-1 text-center text-sm text-gray-500">
					{searchTerm.trim() ? 'Try a different search' : 'Nothing here yet'}
				</p>
			</div>
		{:else}
			<div class="flex h-full flex-col sm:hidden">
				<div class="min-h-0 flex-1 overflow-y-auto">
					<div
						class="divide-y divide-gray-200 rounded-lg border border-gray-200 bg-white shadow-sm"
					>
						{#each rows as row (row.id)}
							<button
								type="button"
								onclick={() => openRegistration(row.id)}
								class="block w-full px-2.5 py-1.5 text-left hover:bg-gray-50 active:bg-gray-100"
							>
								<div class="flex items-center gap-1.5">
									<span class="min-w-0 flex-1 truncate text-xs font-medium text-gray-900"
										>{row.head?.name || '-'}</span
									>
									{#if row.source === 'admin'}
										<span class="{ADMIN_SOURCE_PILL} shrink-0">Admin</span>
									{/if}
									<span class="{eventStatusPill(row.status, row.payment_mode)} max-w-[45%] min-w-0"
										><span class="truncate">{row.head?.city || '-'}</span></span
									>
								</div>
								<div class="mt-0.5 flex items-center gap-1.5 text-[11px] text-gray-500">
									<span class="truncate">{row.head?.mobile || '-'}</span>
									<span class="shrink-0"
										>· {row.member_count} members · {formatRupees(row.total_amount)}</span
									>
									<span class="ml-auto shrink-0">{formatDate(row.paid_at || row.created_at)}</span>
								</div>
							</button>
						{/each}
					</div>
				</div>

				{#if totalPages > 1}
					<div class="mt-1.5 flex flex-shrink-0 items-center justify-between gap-2">
						<button
							onclick={() => goToPage(currentPage - 1)}
							disabled={!canGoPrevious}
							class="flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 disabled:opacity-40"
						>
							<ChevronLeft class="h-3.5 w-3.5" /> Prev
						</button>
						<span class="text-xs text-gray-500">Page {currentPage} of {totalPages}</span>
						<button
							onclick={() => goToPage(currentPage + 1)}
							disabled={!canGoNext}
							class="flex items-center gap-1 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 disabled:opacity-40"
						>
							Next <ChevronRight class="h-3.5 w-3.5" />
						</button>
					</div>
				{/if}
			</div>

			<div class="hidden h-full sm:block">
				<Table
					{columns}
					data={tableData}
					{density}
					pagination={paginationConfig}
					onRowClick={(row) => openRegistration(row._id)}
					onNext={() => goToPage(currentPage + 1)}
					onPrevious={() => goToPage(currentPage - 1)}
					{onLimitChange}
				/>
			</div>
		{/if}
	</div>
</div>
