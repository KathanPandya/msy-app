<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '$lib/components/ui/Button.svelte';
	import ImageViewer from '$lib/components/ui/ImageViewer.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import { APP_CONSTANTS, MAX_PAGE_SIZE } from '$lib/constants/app-constants';
	import paymentApi from '$lib/endpoints/paymentApi';
	import { memberListStore } from '$lib/stores/memberListStore';
	import type { Payment } from '$lib/types/payment';
	import { formatDate } from '$lib/utilities/helperFunc';
	import { formatMemberDisplay } from '$lib/utilities/memberId';
	import {
		downloadPaymentReceipt,
		hasDigitalReceipt,
		receiptErrorMessage
	} from '$lib/utilities/paymentReceipt';
	import { getCachedPayments, setCachedPayments } from '$lib/utilities/paymentsCache';
	import { formatString } from '$lib/utilities/stringUtils';
	import { Calendar, ChevronDown, ChevronUp, Download, LayoutGrid, Plus, Rows3 } from '@lucide/svelte';
	import { onMount, untrack } from 'svelte';
	const backendMapping: Record<string, string> = APP_CONSTANTS.BACKEND_MAPPING;
	const validLimits = APP_CONSTANTS.PAGINATION_OPTIONS.map((o) => Number(o.key));

	let today = new Date();
	let weekAgo = new Date(today);
	weekAgo.setDate(weekAgo.getDate() - 7);
	const defaultStartDate = weekAgo.toISOString().split('T')[0];
	const defaultEndDate = today.toISOString().split('T')[0];

	// Convert to $state (Svelte 5)
	let paymentList = $state<Payment.List>([]);
	// Whole date range (from the backend), not just the loaded page.
	type PaymentSummary = {
		count: number;
		amount: number;
		byMode: { mode: string; count: number; amount: number }[];
		highest: { _id: string; userId: string; amount: number; date: string; payment_mode: string } | null;
	};
	let summary = $state<PaymentSummary | null>(null);
	let isLoading = $state(true);
	let showFilters = $state(false);
	let errors = $state({ startDate: '', endDate: '' });
	let errorMessage = $state('');
	let density = $state<'comfortable' | 'compact'>(
		(typeof localStorage !== 'undefined' &&
			(localStorage.getItem('app_table_density') as 'comfortable' | 'compact')) ||
			'compact'
	);
	let showSummary = $state(
		typeof localStorage !== 'undefined' ? localStorage.getItem('payins_summary_visible') !== '0' : true
	);

	let startDate = $state(page.url.searchParams.get('start') || defaultStartDate);
	let endDate = $state(page.url.searchParams.get('end') || defaultEndDate);

	const initialLimit = Number(page.url.searchParams.get('limit'));
	let currentPage = $state(0);
	let limitPerPage = $state(validLimits.includes(initialLimit) ? initialLimit : 50);
	let totalPayments = $state(0);
	const totalPages = $derived(Math.ceil(totalPayments / limitPerPage));
	// totalPayments can be Infinity when the backend doesn't report a count
	// (see resolveTotal) — show "50+" rather than "∞".
	const totalDisplay = $derived(
		Number.isFinite(totalPayments) ? totalPayments.toLocaleString() : `${((currentPage || 1) * limitPerPage).toLocaleString()}+`
	);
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

	function toggleDensity() {
		density = density === 'comfortable' ? 'compact' : 'comfortable';
		localStorage.setItem('app_table_density', density);
	}

	function toggleSummary() {
		showSummary = !showSummary;
		localStorage.setItem('payins_summary_visible', showSummary ? '1' : '0');
	}

	// The single source of truth for loading is the URL — same pattern as the
	// members list. Tracks page.url so mount / popstate (browser back/forward)
	// both reload correctly. lastLoadedSearch de-dupes our own syncUrl() writes.
	let lastLoadedSearch: string | null = null;
	$effect(() => {
		const search = page.url.searchParams.toString();
		untrack(() => {
			if (search === lastLoadedSearch) return;
			lastLoadedSearch = search;
			applyStateFromUrl(page.url);
			loadInitial(page.url);
		});
	});

	function applyStateFromUrl(url: URL) {
		const sp = url.searchParams;
		startDate = sp.get('start') || defaultStartDate;
		endDate = sp.get('end') || defaultEndDate;
		const lim = Number(sp.get('limit'));
		limitPerPage = validLimits.includes(lim) ? lim : 50;
	}

	async function loadInitial(url: URL = page.url) {
		if (!validateDates()) return;

		const targetPage = Math.max(1, Number(url.searchParams.get('page')) || 1);

		// Reconstruct every page up to targetPage so the paginated window
		// (and Prev/Next) behaves as if the user had paged there manually.
		// Fetched in chunks capped at MAX_PAGE_SIZE — never ask the API for
		// more rows than the largest step size the UI itself offers.
		currentPage = 0;
		paymentList = [];
		const rowsNeeded = targetPage * limitPerPage;

		isLoading = true;
		let skip = 0;
		let total = 0;
		let ok = true;
		try {
			while (skip < rowsNeeded) {
				const chunkLimit = Math.min(MAX_PAGE_SIZE, rowsNeeded - skip);
				const res = await getPayments(skip, chunkLimit);
				if (!res) {
					ok = false;
					break;
				}
				paymentList = [...paymentList, ...res.data];
				total = resolveTotal(res, skip, chunkLimit);
				skip += chunkLimit;
				if (res.data.length < chunkLimit) break; // ran out of data early
			}
			if (ok) {
				totalPayments = total;
				currentPage = targetPage;
			}
		} finally {
			isLoading = false;
		}
	}

	// Keep the date range + pagination state in the URL so it survives
	// navigating away (e.g. to View/Edit a payment) and coming back, and so
	// browser back/forward moves through pages correctly.
	function syncUrl() {
		const p = new URLSearchParams();
		if (startDate) p.set('start', startDate);
		if (endDate) p.set('end', endDate);
		if (currentPage > 1) p.set('page', String(currentPage));
		if (limitPerPage !== 50) p.set('limit', String(limitPerPage));

		const qs = p.toString();
		if (qs === page.url.searchParams.toString()) return;
		lastLoadedSearch = qs;
		goto(qs ? `${page.url.pathname}?${qs}` : page.url.pathname, {
			replaceState: true,
			keepFocus: true,
			noScroll: true
		});
	}

	// Some backends don't send a `total` count for this endpoint. Fall back
	// defensively: if the last chunk came back short, we've hit the end and
	// know the exact count; otherwise assume there may be more (Infinity —
	// renders as "∞"/"…+" rather than crashing on undefined).
	function resolveTotal(res: { data: unknown[]; total?: number }, skip: number, limit: number) {
		if (typeof res.total === 'number') return res.total;
		return res.data.length < limit ? skip + res.data.length : Infinity;
	}

	async function getPayments(skipOverride?: number, limitOverride?: number) {
		errorMessage = '';
		const res = await fetchPayments(skipOverride, limitOverride);
		// Every page carries the same range summary; the first page is enough.
		if ((skipOverride ?? 0) === 0) summary = res?.summary ?? null;
		return res;
	}

	async function fetchPayments(skipOverride?: number, limitOverride?: number) {
		try {
			const skip = skipOverride ?? currentPage * limitPerPage;
			// Never ask the API for more rows than the largest step size the
			// pagination UI itself offers, regardless of what the caller passed.
			const limit = Math.min(limitOverride ?? limitPerPage, MAX_PAGE_SIZE);
			const params = { startDate, endDate, skip, limit };

			// Query-keyed cache: same params (e.g. paging back to a page we've
			// already fetched) return the cached result instead of hitting the API.
			const cacheKey = JSON.stringify(params);
			const cached = getCachedPayments(cacheKey);
			if (cached) return cached;

			isLoading = true;
			const res = await paymentApi.getAllPayments(params);
			setCachedPayments(cacheKey, res);
			return res;
		} catch (err: any) {
			const rawMessage: string = err.response?.data?.message || '';
			errorMessage = /cast to date|invalid date/i.test(rawMessage)
				? 'Please enter a valid start and end date.'
				: rawMessage || 'Failed to fetch payments. Please try again.';
			paymentList = [];
		} finally {
			isLoading = false;
		}
	}

	async function goNext(force: boolean = false) {
		if (!force) {
			if (isLoading || !canGoNext) return;
		}

		// We already hold this page's rows from an earlier fetch (e.g. the user
		// paged forward, then back, then forward again) — just slide the window
		// instead of refetching/re-appending it.
		if (!force && paymentList.length >= (currentPage + 1) * limitPerPage) {
			currentPage += 1;
			syncUrl();
			return;
		}

		const skip = currentPage * limitPerPage;
		const res = await getPayments(skip, limitPerPage);
		if (res) {
			paymentList = [...paymentList, ...res.data];
			totalPayments = resolveTotal(res, skip, limitPerPage);
			currentPage += 1;
			syncUrl();
		}
	}

	function goPrevious() {
		if (!canGoPrevious) return;
		currentPage -= 1;
		syncUrl();
	}

	function changeLimit(v: string) {
		limitPerPage = Number(v);
		currentPage = 0;
		paymentList = [];
		goNext(true);
	}

	async function applyDateFilter() {
		if (!validateDates()) return;
		currentPage = 0;
		paymentList = [];
		const res = await getPayments(0, limitPerPage);
		if (res) {
			paymentList = res.data;
			totalPayments = resolveTotal(res, 0, limitPerPage);
			currentPage = 1;
		}
		syncUrl();
	}

	onMount(() => {
		if ($memberListStore.members.length === 0) {
			memberListStore.fetchAllMembers();
		}
	});

	function toggleFilters() {
		showFilters = !showFilters;
	}

	// ---------- Delete flow ----------
	let deletingRow = $state<any | null>(null);
	let deleteReason = $state('');
	let deleteLoading = $state(false);
	let deleteResponse = $state<{ success: boolean; message: string } | null>(null);
	let deleteAutoCloseTimer: ReturnType<typeof setTimeout> | null = null;

	function openDelete(row: any) {
		if (deleteAutoCloseTimer) clearTimeout(deleteAutoCloseTimer);
		deletingRow = row;
		deleteReason = '';
		deleteResponse = null;
	}

	function closeDelete() {
		if (deleteAutoCloseTimer) clearTimeout(deleteAutoCloseTimer);
		const shouldReload = deleteResponse?.success || deleteResponse?.message === 'Payment not found';
		deletingRow = null;
		if (shouldReload) loadInitial();
	}

	async function confirmDelete() {
		if (!deletingRow || !deleteReason.trim()) return;
		deleteLoading = true;
		try {
			const res = await paymentApi.deletePayment({
				id: deletingRow._id,
				reason: deleteReason.trim()
			});
			deleteResponse = { success: res.success, message: res.message };
			if (res.success) deleteAutoCloseTimer = setTimeout(closeDelete, 2000);
		} catch (err: any) {
			const data = err.response?.data;
			deleteResponse = {
				success: false,
				message: data?.message || data?.errors?.map((e: any) => e.msg).join(', ') || err.message
			};
		} finally {
			deleteLoading = false;
		}
	}

	function goToUpdate(row: any) {
		goto(`/payins/update/${row._id}`, {
			state: { returnTo: page.url.pathname + page.url.search }
		});
	}

	// View modal: shows the payment's details, with an Edit button that
	// navigates to the update page (reuses goToUpdate's row+payment merge).
	let viewingRow = $state<any | null>(null);
	const viewingDetails = $derived.by(() => {
		if (!viewingRow) return null;
		const matchedPayment = paymentList.find((payment) => payment._id == viewingRow._id);
		return { ...viewingRow, ...matchedPayment };
	});

	function openView(row: any) {
		viewingRow = row;
	}

	function closeView() {
		viewingRow = null;
		receiptError = '';
	}

	let receiptLoading = $state(false);
	let receiptError = $state('');

	// From the row menu there's no modal open, so a failure opens the details modal to show the error.
	async function downloadReceipt(row: any) {
		const payment = paymentList.find((p) => p._id === row._id);
		if (!payment) return;
		receiptLoading = true;
		receiptError = '';
		try {
			await downloadPaymentReceipt(payment);
		} catch (err: any) {
			viewingRow = row;
			receiptError = receiptErrorMessage(err);
		} finally {
			receiptLoading = false;
		}
	}

	function editFromView() {
		if (!viewingRow) return;
		goToUpdate(viewingRow);
		closeView();
	}

	function validateDates() {
		errors = { startDate: '', endDate: '' };
		let isValid = true;

		if (!startDate) {
			errors.startDate = 'Start date is required';
			isValid = false;
		}

		if (!endDate) {
			errors.endDate = 'End date is required';
			isValid = false;
		}

		if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
			errors.endDate = 'End date must be after start date';
			isValid = false;
		}

		return isValid;
	}

	// Table columns configuration
	const columns = [
		{ key: 'memberName', label: 'Member Name' },
		{ key: 'amount', label: 'Amount' },
		{ key: 'date', label: 'Date' },
		{ key: 'paymentMode', label: 'Mode' },
		{ key: 'paymentType', label: 'Type' }
	];

	function rowMenu(row: any) {
		return [
			{ label: 'View', onclick: () => openView(row) },
			...(hasDigitalReceipt(paymentList.find((p) => p._id === row._id) ?? null)
				? [{ label: 'Download Receipt', onclick: () => downloadReceipt(row) }]
				: []),
			{ label: 'Edit', onclick: () => goToUpdate(row) },
			{ label: 'Delete', onclick: () => openDelete(row), danger: true }
		];
	}

	const MODE_LABELS: Record<string, string> = Object.fromEntries(
		APP_CONSTANTS.PAYMENT_MODES.filter((m) => m.key).map((m) => [m.key, m.label])
	);
	const formatRupees = (n: number) =>
		new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 2 }).format(n);
	const highestMember = $derived(
		summary?.highest
			? $memberListStore.members.find((user) => user._id === summary?.highest?.userId)
			: undefined
	);

	// Transform user data for table — sliced to the current page's window,
	// same as the members list (paymentList accumulates every page fetched
	// so Prev/Next don't need to refetch already-loaded pages).
	const tableData = $derived(
		paymentList.slice((currentPage - 1) * limitPerPage, limitPerPage * currentPage).map((payment) => {
			const member = $memberListStore.members.find((user) => user._id === payment.userId);
			return {
				userId: member?._id,
				memberId: member?.member_id,
				_id: payment._id,
				memberName: member
					? formatMemberDisplay(member.name, member.member_id)
					: '-',
				amount: payment.amount,
				date: formatDate(payment.date),
				paymentMode: formatString(payment.payment_mode, ['capitalize-first']) || '-',
				paymentType: backendMapping[payment.payment_type]
			};
		})
	);
</script>

<div class="flex h-full flex-col">
	<!-- Fixed Header - stays at top -->
	<div class="mb-1.5 flex-shrink-0 space-y-1.5">
		<!-- Below 640px: Collapsible Filter + Add Button -->
		<div class="sm:hidden">
			<div class="flex items-center gap-3">
				<!-- Filter Toggle Button — shows the selected date range, sized to content -->
				<button
					onclick={toggleFilters}
					class="flex w-auto shrink-0 items-center gap-2 rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-medium text-gray-700 shadow-sm transition-colors hover:bg-gray-50"
				>
					<span>{formatDate(startDate)} – {formatDate(endDate)}</span>
					{#if showFilters}
						<ChevronUp class="h-3.5 w-3.5 flex-shrink-0" />
					{:else}
						<ChevronDown class="h-3.5 w-3.5 flex-shrink-0" />
					{/if}
				</button>

				<!-- Add Payment Button (right-aligned) -->
				<div class="ml-auto">
					<Button variant="primary" size="sm" onclick={() => goto('/payins/create')}>
						<div class="flex items-center justify-center gap-1.5">
							<Plus class="h-3.5 w-3.5" />
							<span>Add</span>
						</div>
					</Button>
				</div>
			</div>

			<!-- Collapsible Filter Content -->
			{#if showFilters}
				<div class="mt-1.5 space-y-1.5 rounded-lg border border-gray-200 bg-white p-3 shadow-sm">
					<!-- Start Date + End Date (test: same row, revert to stacked if it doesn't work) -->
					<div class="flex gap-1.5">
						<div class="min-w-0 flex-1">
							<Input
								id="startDate-mobile"
								label="Start Date"
								labelStyle="border"
								type="date"
								bind:value={startDate}
								error={errors.startDate}
								placeholder="Select start date"
								required
								disabled={isLoading}
							/>
						</div>

						<div class="min-w-0 flex-1">
							<Input
								id="endDate-mobile"
								label="End Date"
								labelStyle="border"
								type="date"
								bind:value={endDate}
								error={errors.endDate}
								placeholder="Select end date"
								required
								disabled={isLoading}
							/>
						</div>
					</div>

					<!-- Apply Button -->
					<Button variant="primary" size="sm" onclick={applyDateFilter} disabled={isLoading}>
						{#if isLoading}
							<div class="flex items-center justify-center gap-1.5">
								<div
									class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"
								></div>
								<span>Loading...</span>
							</div>
						{:else}
							<div class="flex items-center justify-center gap-1.5">
								<Calendar class="h-3.5 w-3.5" />
								<span>Apply</span>
							</div>
						{/if}
					</Button>
				</div>
			{/if}
		</div>

		<!-- 640px and up: Date Range Filter -->
		<div class="hidden w-full flex-nowrap items-center gap-3 sm:flex">
			<!-- Start Date -->
			<div class="min-w-0 max-w-[215px] shrink grow-0 basis-[215px]">
				<Input
					id="startDate"
					label="Start Date"
					labelStyle="border"
					size="sm"
					type="date"
					bind:value={startDate}
					error={errors.startDate}
					placeholder="Select start date"
					required
					disabled={isLoading}
				/>
			</div>

			<!-- End Date -->
			<div class="min-w-0 max-w-[215px] shrink grow-0 basis-[215px]">
				<Input
					id="endDate"
					label="End Date"
					labelStyle="border"
					size="sm"
					type="date"
					bind:value={endDate}
					error={errors.endDate}
					placeholder="Select end date"
					required
					disabled={isLoading}
				/>
			</div>

			<!-- Apply Button -->
			<div class="shrink-0 grow-0">
				<Button variant="primary" size="sm" onclick={applyDateFilter} disabled={isLoading}>
					{#if isLoading}
						<div class="flex items-center justify-center gap-1.5">
							<div
								class="h-3.5 w-3.5 animate-spin rounded-full border-2 border-solid border-white border-r-transparent"
							></div>
							<span>Loading...</span>
						</div>
					{:else}
						<div class="flex items-center justify-center gap-1.5">
							<Calendar class="h-3.5 w-3.5" />
							<span>Apply</span>
						</div>
					{/if}
				</Button>
			</div>

			<!-- Add Payment Button (right-aligned) -->
			<div class="ml-auto shrink-0 grow-0">
				<Button variant="primary" size="sm" onclick={() => goto('/payins/create')}>
					<div class="flex items-center justify-center gap-1.5">
						<Plus class="h-3.5 w-3.5" />
						<span>Add Payment</span>
					</div>
				</Button>
			</div>
		</div>

		<!-- Summary toggle stays above the summary -->
		{#if !isLoading && paymentList.length > 0 && summary}
			<div class="flex items-center justify-end px-1">
				<button
					type="button"
					onclick={toggleSummary}
					class="text-xs font-medium text-blue-600 hover:underline"
				>
					{showSummary ? 'Hide summary' : 'Show summary'}
				</button>
			</div>
		{/if}
	</div>

	<!-- Scrollable Table Area - takes remaining space -->
	<div class="min-h-0 flex-1">
		{#if isLoading}
			<div
				class="flex h-full items-center justify-center rounded-lg border border-gray-200 bg-white shadow-sm"
			>
				<div class="text-center">
					<div
						class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
					></div>
					<p class="mt-2 text-sm text-gray-600">Loading payments...</p>
				</div>
			</div>
		{:else if tableData.length === 0}
			<div
				class="p-lg flex h-full flex-col items-center justify-center rounded-lg border border-gray-200 bg-white p-6 shadow-sm"
			>
				<svg class="h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
					<path
						stroke-linecap="round"
						stroke-linejoin="round"
						stroke-width="2"
						d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"
					/>
				</svg>
				<h3 class="mt-2 text-sm font-medium text-gray-900">No payments found</h3>
				<p class="mt-1 text-center text-sm text-gray-500">
					{startDate && endDate
						? 'Try a different date range'
						: 'Get started by adding a new payment'}
				</p>
				{#if !startDate && !endDate}
					<div class="mt-6">
						<Button variant="primary" onclick={() => goto('/payins/create')}>
							<Plus class="mr-2 h-4 w-4" />
							Add Payment
						</Button>
					</div>
				{/if}
				{#if errorMessage}
					<div class="rounded-lg border border-red-200 bg-red-50 p-4">
						<div class="flex items-start">
							<svg class="mt-0.5 h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
								<path
									fill-rule="evenodd"
									d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
									clip-rule="evenodd"
								/>
							</svg>
							<p class="ml-3 text-sm text-red-800">{errorMessage}</p>
						</div>
					</div>
				{/if}
			</div>
		{:else}
			<!-- Summary stays put; the table gets the height left under it. -->
			<div class="flex h-full flex-col">
				{#if summary && showSummary}
					<!-- Summary of the whole date range: one strip, each stat in its own section -->
					<div
						class="mb-3 flex shrink-0 flex-wrap divide-gray-200 rounded-lg border border-gray-200 bg-white py-1.5 sm:flex-nowrap sm:divide-x sm:py-0"
					>
						<div class="px-3 py-1 sm:px-4 sm:py-2.5">
							<p class="text-[11px] font-medium tracking-wide text-gray-500 uppercase">Payments</p>
							<p class="text-base font-semibold text-gray-900">{summary.count.toLocaleString('en-IN')}</p>
						</div>
						<div class="px-3 py-1 sm:px-4 sm:py-2.5">
							<p class="text-[11px] font-medium tracking-wide text-gray-500 uppercase">Total</p>
							<p class="text-base font-semibold text-gray-900">{formatRupees(summary.amount)}</p>
						</div>
						<div class="min-w-0 px-3 py-1 sm:px-4 sm:py-2.5">
							<p class="text-[11px] font-medium tracking-wide text-gray-500 uppercase">Highest</p>
							{#if summary.highest}
								<p class="truncate text-base font-semibold text-gray-900">
									{formatRupees(summary.highest.amount)}
									{#if highestMember}
										<span class="text-xs font-normal text-gray-500">
											{formatMemberDisplay(highestMember.name, highestMember.member_id)}
										</span>
									{/if}
								</p>
							{:else}
								<p class="text-base font-semibold text-gray-900">-</p>
							{/if}
						</div>
						<div class="w-full px-3 py-1 sm:px-4 sm:py-2.5 sm:w-auto sm:flex-1">
							<p class="text-[11px] font-medium tracking-wide text-gray-500 uppercase">By Mode</p>
							<div class="mt-0.5 flex flex-wrap gap-1.5">
								{#each summary.byMode as m (m.mode)}
									<span
										class="inline-flex items-center gap-1 rounded-md bg-gray-100 px-2 py-0.5 text-xs text-gray-600"
									>
										{MODE_LABELS[m.mode] || m.mode || '-'}
										<b class="font-semibold text-gray-900">{formatRupees(m.amount)}</b>
										<span class="text-gray-400">· {m.count}</span>
									</span>
								{/each}
							</div>
						</div>
					</div>
				{/if}
				<!-- Results count + table controls, sitting right above the table -->
				<div class="mb-2 flex shrink-0 items-center justify-between px-1">
					<p class="text-sm text-gray-700">
						{tableData.length ? (currentPage - 1) * limitPerPage + 1 : 0}–{(currentPage - 1) *
							limitPerPage +
							tableData.length} of {totalDisplay}
					</p>
					<div class="flex items-center gap-3">
						<button
							type="button"
							onclick={toggleDensity}
							title={density === 'comfortable' ? 'Switch to compact view' : 'Switch to comfortable view'}
							class="flex items-center gap-1.5 rounded-md border border-gray-300 bg-white px-2 py-1 text-xs font-medium text-gray-700 hover:bg-gray-50"
						>
							{#if density === 'comfortable'}
								<Rows3 class="h-3.5 w-3.5" />
								<span class="hidden sm:inline">Compact</span>
							{:else}
								<LayoutGrid class="h-3.5 w-3.5" />
								<span class="hidden sm:inline">Comfortable</span>
							{/if}
						</button>
					</div>
				</div>
				<div class="min-h-0 flex-1">
					<Table
						pagination={paginationConfig}
						{columns}
						data={tableData}
						{rowMenu}
						onNext={goNext}
						onPrevious={goPrevious}
						onLimitChange={changeLimit}
						{density}
					/>
				</div>
			</div>
		{/if}
	</div>
</div>

<!-- Payment Details Modal -->
<Modal open={!!viewingRow} onClose={closeView} title="Payment Details">
	{#if viewingDetails}
		<div class="space-y-4 text-sm">
			<div class="grid grid-cols-2 gap-3">
				<div>
					<p class="text-xs text-gray-500">Member</p>
					<p class="font-medium text-gray-900">{viewingDetails.memberName}</p>
				</div>
				<div>
					<p class="text-xs text-gray-500">Amount</p>
					<p class="font-medium text-gray-900">₹{viewingDetails.amount}</p>
				</div>
				<div>
					<p class="text-xs text-gray-500">Date</p>
					<p class="font-medium text-gray-900">{formatDate(viewingDetails.date)}</p>
				</div>
				<div>
					<p class="text-xs text-gray-500">Payment Mode</p>
					<p class="font-medium text-gray-900">
						{formatString(viewingDetails.payment_mode, ['capitalize-first']) || '-'}
					</p>
				</div>
				<div>
					<p class="text-xs text-gray-500">Payment Type</p>
					<p class="font-medium text-gray-900">
						{backendMapping[viewingDetails.payment_type] || '-'}
					</p>
				</div>
				<div>
					<p class="text-xs text-gray-500">Reference Number</p>
					<p class="font-medium text-gray-900">{viewingDetails.payment_reference || '-'}</p>
				</div>
				<div>
					<p class="text-xs text-gray-500">Receipt Number</p>
					<p class="font-medium text-gray-900">{viewingDetails.reciept_number || '-'}</p>
				</div>
			</div>

			{#if viewingDetails.remarks}
				<div>
					<p class="text-xs text-gray-500">Description</p>
					<p class="font-medium text-gray-900">{viewingDetails.remarks}</p>
				</div>
			{/if}

			{#if viewingDetails.photo}
				<div>
					<p class="mb-1 text-xs text-gray-500">Receipt</p>
					<ImageViewer src={viewingDetails.photo} alt="Payment Receipt" thumbnailSize="medium" />
				</div>
			{/if}
		</div>

		{#if receiptError}
			<p class="mt-3 text-sm text-red-600">{receiptError}</p>
		{/if}

		<div class="mt-4 flex justify-end gap-2 border-t border-gray-200 pt-3">
			{#if hasDigitalReceipt(viewingDetails)}
				<Button variant="secondary" size="sm" onclick={() => downloadReceipt(viewingRow)} disabled={receiptLoading}>
					<span class="inline-flex items-center gap-1.5">
						<Download class="h-3.5 w-3.5" />
						{receiptLoading ? 'Generating...' : 'Download Receipt'}
					</span>
				</Button>
			{/if}
			<Button variant="primary" size="sm" onclick={editFromView}>Edit</Button>
		</div>
	{/if}
</Modal>

<!-- Delete confirmation modal -->
<Modal open={!!deletingRow} onClose={closeDelete} title="Delete Payment">
	<div class="space-y-3 text-sm">
		{#if !deleteResponse}
			<p class="text-gray-700">This is a sensitive action — please double-check before deleting.</p>
			<Input
				id="delete-reason"
				label="Reason"
				bind:value={deleteReason}
				required
				disabled={deleteLoading}
			/>
			<div class="flex justify-end gap-2 border-t border-gray-200 pt-3">
				<Button variant="secondary" size="sm" onclick={closeDelete} disabled={deleteLoading}
					>Cancel</Button
				>
				<Button
					variant="danger"
					size="sm"
					onclick={confirmDelete}
					disabled={deleteLoading || !deleteReason.trim()}
				>
					{deleteLoading ? 'Deleting...' : 'Delete'}
				</Button>
			</div>
		{:else}
			<p class={deleteResponse.success ? 'text-green-700' : 'text-red-600'}>
				{deleteResponse.message}
			</p>
			<div class="flex justify-end border-t border-gray-200 pt-3">
				<Button variant="secondary" size="sm" onclick={closeDelete}>Close</Button>
			</div>
		{/if}
	</div>
</Modal>
