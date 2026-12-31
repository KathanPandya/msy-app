<script lang="ts">
	import { goto } from '$app/navigation';
	import { page } from '$app/state';
	import Button from '$lib/components/ui/Button.svelte';
	import ImageViewer from '$lib/components/ui/ImageViewer.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import eventRegistrationApi from '$lib/endpoints/eventRegistrationApi';
	import optionApi from '$lib/endpoints/optionApi';
	import type { EventRegistration } from '$lib/types/eventRegistration';
	import type { Option } from '$lib/types/option';
	import { formatDate } from '$lib/utilities/helperFunc';
	import {
		ADMIN_SOURCE_PILL,
		eventPaymentLabel,
		eventStatusLabel,
		eventStatusPill
	} from '$lib/utilities/eventRegistrationUtils';
	import { formatRupees, fullName, parseRegistrationError } from '$lib/utilities/registrationUtils';
	import { CheckCircle2 } from '@lucide/svelte';
	import { onMount } from 'svelte';

	const registrationId = $derived(page.params.id as string);
	const returnTo = $derived((page.state as any)?.returnTo || '/event-registrations');

	let detail = $state<EventRegistration.AdminDetail | null>(null);
	let options = $state<Record<string, Option.Item[]>>({});
	let isLoading = $state(true);
	let loadError = $state('');

	onMount(async () => {
		try {
			options = (await optionApi.list({ lists: ['relation', 'profession', 'gotra'] })).options;
		} catch {}
	});

	let lastLoadedId: string | null = null;
	$effect(() => {
		const id = registrationId;
		if (!id || id === lastLoadedId) return;
		lastLoadedId = id;
		load(id);
	});

	async function load(id: string) {
		loadError = '';
		isLoading = true;
		try {
			detail = (await eventRegistrationApi.adminDetail({ id })).data;
		} catch (err) {
			loadError = parseRegistrationError(err, 'Could not load this registration.');
		} finally {
			isLoading = false;
		}
	}

	// Hide: soft delete for a pending form nobody will pay for.
	let showHide = $state(false);
	let hideLoading = $state(false);
	let hideError = $state('');

	function openHide() {
		hideError = '';
		showHide = true;
	}

	async function confirmHide() {
		if (!detail) return;
		hideLoading = true;
		hideError = '';
		try {
			await eventRegistrationApi.adminHide({ id: detail.id });
			showHide = false;
			goto(returnTo);
		} catch (err) {
			hideError = parseRegistrationError(err, 'Could not hide this registration.');
		} finally {
			hideLoading = false;
		}
	}

	const label = (list: string, key: string | null | undefined) =>
		(key && options[list]?.find((o) => o.key === key)?.label_en) || key || '-';

	const head = $derived(detail?.members.find((m) => m.is_head) ?? detail?.members[0]);
	const checkedIn = $derived(detail?.members.filter((m) => m.checked_in_at).length ?? 0);

	const enteredAt = (iso: string) =>
		`${formatDate(iso)} ${new Date(iso).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}`;

	function memberFields(m: EventRegistration.Member) {
		return [
			{ label: 'Relation', value: m.is_head ? 'Self' : label('relation', m.relation) },
			{ label: 'Date of birth', value: formatDate(m.date_of_birth) },
			{ label: 'Profession', value: label('profession', m.profession) },
			{ label: 'Mobile', value: m.mobile || '-' },
			{ label: 'WhatsApp', value: m.whatsapp || '-' },
			{ label: 'Email', value: m.email || '-' },
			{ label: 'Gotra', value: label('gotra', m.gotra) },
			{ label: 'Native place', value: m.native_place || '-' },
			{ label: 'Fee', value: formatRupees(m.fee) },
			{
				label: 'Address',
				value: [m.address, m.city, m.pincode].filter(Boolean).join(', ') || '-',
				wide: true
			}
		];
	}
</script>

<div class="mx-auto flex h-full w-full max-w-5xl flex-col">
	{#if isLoading}
		<div class="flex h-full items-center justify-center">
			<div class="text-center">
				<div
					class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
				></div>
				<p class="mt-2 text-sm text-gray-600">Loading registration...</p>
			</div>
		</div>
	{:else if loadError || !detail}
		<div class="flex h-full flex-col items-center justify-center">
			<h3 class="text-sm font-medium text-gray-900">{loadError || 'Registration not found'}</h3>
			<div class="mt-4">
				<Button variant="secondary" size="sm" onclick={() => goto(returnTo)}
					>Back to event registrations</Button
				>
			</div>
		</div>
	{:else}
		<div class="min-h-0 flex-1 space-y-3 overflow-y-auto pb-4">
			<div class="border-b border-gray-200 py-2">
				<div class="flex flex-wrap items-center gap-1.5">
					<span class={eventStatusPill(detail.status, detail.payment_mode)}
						>{eventStatusLabel(detail.status, detail.payment_mode)}</span
					>
					{#if detail.source === 'admin'}<span class={ADMIN_SOURCE_PILL}>Admin</span>{/if}
					<span class="ml-auto text-sm font-semibold text-gray-900"
						>{formatRupees(detail.total_amount)}</span
					>
				</div>
				<h1 class="mt-1 text-base font-semibold break-words text-gray-900">
					{head ? fullName(head) : '-'}
				</h1>
				<p class="mt-0.5 text-xs text-gray-500">
					Created {formatDate(detail.created_at)}
					· {detail.paid_at ? `paid ${formatDate(detail.paid_at)}` : 'not paid yet'}
					· {detail.members.length} members · {checkedIn} checked in
				</p>
				{#if detail.source === 'admin' || detail.marked_paid_by}
					<p class="mt-0.5 text-xs text-gray-500">
						{#if detail.source === 'admin'}
							Added by {detail.added_by || '-'} ·
						{:else}
							Filled online · marked paid by {detail.marked_paid_by} ·
						{/if}
						{#if detail.payment_mode === 'complimentary'}
							Complimentary pass
						{:else}
							Paid by {eventPaymentLabel(detail.source, detail.payment_mode)}
						{/if}
					</p>
					{#if detail.payment_mode === 'complimentary' && detail.complimentary_note}
						<p class="mt-0.5 text-xs break-words text-gray-500">
							Note: {detail.complimentary_note}
						</p>
					{/if}
					{#if detail.payment_screenshot_url}
						<div class="mt-1.5">
							<ImageViewer
								src={detail.payment_screenshot_url}
								alt="Payment screenshot"
								thumbnailSize="small"
							/>
						</div>
					{/if}
				{/if}
				{#if detail.status === 'payment_pending'}
					<div class="mt-2 flex flex-wrap gap-2">
						<Button
							size="sm"
							onclick={() => goto('/event-registrations/new?from=' + detail?.id)}
						>
							Fill form &amp; mark paid
						</Button>
						<Button variant="danger" size="sm" onclick={openHide}>Hide registration</Button>
					</div>
				{/if}
				{#if detail.razorpay_order_id || detail.razorpay_payment_id}
					<p class="mt-0.5 text-xs text-gray-500">
						{#if detail.razorpay_order_id}Order {detail.razorpay_order_id}{/if}
						{#if detail.razorpay_payment_id}· Payment {detail.razorpay_payment_id}{/if}
					</p>
				{/if}
			</div>

			{#each detail.members as m (m.id)}
				<div class="rounded-lg bg-white p-3 shadow-sm">
					<div class="mb-2 flex items-center gap-2 border-b pb-1.5">
						<h2 class="min-w-0 flex-1 truncate text-sm font-semibold text-gray-800">
							{fullName(m)}
							{#if m.is_head}<span class="ml-1 text-xs font-normal text-gray-500">(Head)</span>{/if}
						</h2>
						{#if m.checked_in_at}
							<span class="flex shrink-0 items-center gap-1 text-xs font-medium text-green-700">
								<CheckCircle2 class="h-3.5 w-3.5" />
								Entered {enteredAt(m.checked_in_at)}
							</span>
						{:else}
							<span class="shrink-0 text-xs text-gray-500">Not checked in</span>
						{/if}
					</div>
					<dl class="grid grid-cols-2 gap-x-3 gap-y-2 sm:grid-cols-3 lg:grid-cols-5">
						{#each memberFields(m) as field (field.label)}
							<div class="min-w-0 {field.wide ? 'col-span-2 sm:col-span-3 lg:col-span-5' : ''}">
								<dt class="text-[11px] font-medium text-gray-500">{field.label}</dt>
								<dd class="text-sm break-words text-gray-900">{field.value}</dd>
							</div>
						{/each}
					</dl>
				</div>
			{/each}
		</div>
	{/if}
</div>

<Modal open={showHide} onClose={() => !hideLoading && (showHide = false)} title="Hide registration">
	<p class="text-sm text-gray-700">
		Hide the registration of <span class="font-medium">{head ? fullName(head) : '-'}</span>? It
		will no longer appear in the list, counts or exports, and it can't be paid online or marked paid.
	</p>
	{#if hideError}
		<p class="mt-2 text-xs text-red-600">{hideError}</p>
	{/if}
	<div class="mt-3 flex justify-end gap-2">
		<Button variant="secondary" size="sm" onclick={() => (showHide = false)} disabled={hideLoading}
			>Cancel</Button
		>
		<Button variant="danger" size="sm" onclick={confirmHide} disabled={hideLoading}>
			{hideLoading ? 'Hiding...' : 'Hide'}
		</Button>
	</div>
</Modal>
