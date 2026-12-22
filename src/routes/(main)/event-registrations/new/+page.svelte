<script lang="ts">
	import { page } from '$app/state';
	import { goto } from '$app/navigation';
	import { onMount, tick } from 'svelte';
	import { t, type Lang } from '$lib/i18n';
	import type { DictKey } from '$lib/i18n/translations';
	import optionApi from '$lib/endpoints/optionApi';
	import eventRegistrationApi from '$lib/endpoints/eventRegistrationApi';
	import uploadApi from '$lib/endpoints/uploadApi';
	import type { Option } from '$lib/types/option';
	import type { EventRegistration } from '$lib/types/eventRegistration';
	import { formatDate } from '$lib/utilities/helperFunc';
	import { parseRegistrationError } from '$lib/utilities/registrationUtils';
	import Button from '$lib/components/ui/Button.svelte';
	import Input from '$lib/components/ui/Input.svelte';
	import Select from '$lib/components/ui/Select.svelte';
	import Modal from '$lib/components/ui/Modal.svelte';
	import Card from '$lib/components/ui/Card.svelte';
	import ImageViewer from '$lib/components/ui/ImageViewer.svelte';
	import { Plus, Trash2, Upload } from '@lucide/svelte';

	// With ?from=<id>: a pending online form, pre-filled so the admin can check it and mark it paid
	// (the same form becomes paid; no new one is made). No local draft in that case.
	// Filled by an admin after the family paid by QR or cash, or for a complimentary (free) pass.
	// Same fields and rules as the public form (/form), on one screen, and saved as paid so the
	// pass goes out on WhatsApp. A complimentary pass is saved with a ₹0 total.

	type Person = {
		firstName: string;
		middleName: string;
		lastName: string;
		dobDay: string;
		dobMonth: string;
		dobYear: string;
		relation: string;
		profession: string;
		ownMobile: boolean;
		mobile: string;
		whatsappSame: boolean;
		whatsapp: string;
		ownEmail: boolean;
		email: string;
		sameAddress: boolean;
		address: string;
		city: string;
		pincode: string;
		sameGotra: boolean;
		gotra: string;
		sameVatan: boolean;
		vatan: string;
	};
	type Field =
		| 'firstName'
		| 'middleName'
		| 'lastName'
		| 'dob'
		| 'relation'
		| 'profession'
		| 'mobile'
		| 'whatsapp'
		| 'email'
		| 'address'
		| 'city'
		| 'pincode'
		| 'gotra'
		| 'vatan';
	type Errors = Partial<Record<Field, string>>;

	// Separate from the public form's draft, so the two never overwrite each other.
	const DRAFT_KEY = 'msy-admin-event-registration-draft-v1';
	// Same rule and fee as the public form and the server.
	const MIN_AGE = 10;
	const FEE_PER_MEMBER = 100;

	const MONTHS = {
		en: [
			'January',
			'February',
			'March',
			'April',
			'May',
			'June',
			'July',
			'August',
			'September',
			'October',
			'November',
			'December'
		],
		guj: [
			'જાન્યુઆરી',
			'ફેબ્રુઆરી',
			'માર્ચ',
			'એપ્રિલ',
			'મે',
			'જૂન',
			'જુલાઈ',
			'ઓગસ્ટ',
			'સપ્ટેમ્બર',
			'ઓક્ટોબર',
			'નવેમ્બર',
			'ડિસેમ્બર'
		]
	};
	const thisYear = new Date().getFullYear();

	const HEAD_FIELDS: Field[] = [
		'firstName',
		'middleName',
		'lastName',
		'dob',
		'profession',
		'mobile',
		'whatsapp',
		'email',
		'address',
		'city',
		'pincode',
		'gotra',
		'vatan'
	];
	const MEMBER_FIELDS: Field[] = [...HEAD_FIELDS, 'relation'];

	// Members start as "same as head" for everything shared, so only names, DOB, relation and
	// profession need typing in the usual case.
	const emptyPerson = (isHead: boolean): Person => ({
		firstName: '',
		middleName: '',
		lastName: '',
		dobDay: '',
		dobMonth: '',
		dobYear: '',
		relation: '',
		profession: '',
		ownMobile: isHead,
		mobile: '',
		whatsappSame: true,
		whatsapp: '',
		ownEmail: isHead,
		email: '',
		sameAddress: !isHead,
		address: '',
		city: '',
		pincode: '',
		sameGotra: !isHead,
		gotra: '',
		sameVatan: !isHead,
		vatan: ''
	});

	// Admin pages have no /guj prefix, so the language rides on ?lang=guj.
	const lang = $derived<Lang | undefined>(
		page.url.searchParams.get('lang') === 'guj' ? 'guj' : undefined
	);
	const L = $derived(lang === 'guj' ? 'guj' : 'en');

	const dayOptions = $derived([
		{ key: '', label: t(lang, 'frDay') },
		...Array.from({ length: 31 }, (_, i) => ({ key: String(i + 1), label: String(i + 1) }))
	]);
	const monthOptions = $derived([
		{ key: '', label: t(lang, 'frMonth') },
		...MONTHS[L].map((m, i) => ({ key: String(i + 1), label: m }))
	]);
	const latestBirthYear = thisYear - MIN_AGE;
	const yearOptions = $derived([
		{ key: '', label: t(lang, 'frYear') },
		...Array.from({ length: latestBirthYear - (thisYear - 100) + 1 }, (_, i) => ({
			key: String(latestBirthYear - i),
			label: String(latestBirthYear - i)
		}))
	]);

	let options = $state<Record<string, Option.Item[]>>({});
	let optionsError = $state('');
	const selectOptions = (list: string) => [
		{ key: '', label: t(lang, 'frSelect') },
		...(options[list] ?? []).map((o) => ({
			key: o.key,
			label: L === 'guj' ? o.label_guj : o.label_en
		}))
	];
	const gotraOptions = $derived(selectOptions('gotra'));
	const professionOptions = $derived(selectOptions('profession'));
	const relationOptions = $derived(selectOptions('relation'));

	let head = $state<Person>(emptyPerson(true));
	let members = $state<Person[]>([]);
	let paymentMode = $state<EventRegistration.AdminPaymentMode | ''>('');
	let screenshotUrl = $state('');
	let complimentaryNote = $state('');
	// Index 0 is the head, i + 1 is members[i].
	let errors = $state<Record<number, Errors>>({});
	let paymentError = $state('');
	let formError = $state('');
	let isUploading = $state(false);
	let isSaving = $state(false);
	let duplicates = $state<EventRegistration.MobileMatch[]>([]);
	let restored = false;

	const fromId = page.url.searchParams.get('from');
	let pendingLoading = $state(Boolean(fromId));
	let pendingError = $state('');

	// A saved member back into the form's shape. Shared fields follow the stored same-as-head ticks.
	function toPerson(m: EventRegistration.AdminDetail['members'][number]): Person {
		const sah = m.same_as_head ?? {};
		const [y = '', mo = '', d = ''] = (m.date_of_birth ?? '').slice(0, 10).split('-');
		const own = (flag: boolean | undefined) => m.is_head || !flag;
		return {
			firstName: m.first_name ?? '',
			middleName: m.middle_name ?? '',
			lastName: m.surname ?? '',
			dobDay: d ? String(Number(d)) : '',
			dobMonth: mo ? String(Number(mo)) : '',
			dobYear: y,
			relation: m.relation ?? '',
			profession: m.profession ?? '',
			ownMobile: own(sah.mobile),
			mobile: own(sah.mobile) ? (m.mobile ?? '') : '',
			whatsappSame: !m.whatsapp || m.whatsapp === m.mobile,
			whatsapp: m.whatsapp && m.whatsapp !== m.mobile ? m.whatsapp : '',
			ownEmail: own(sah.email),
			email: own(sah.email) ? (m.email ?? '') : '',
			sameAddress: !m.is_head && Boolean(sah.address),
			address: m.is_head || !sah.address ? (m.address ?? '') : '',
			city: m.is_head || !sah.address ? (m.city ?? '') : '',
			pincode: m.is_head || !sah.address ? (m.pincode ?? '') : '',
			sameGotra: !m.is_head && Boolean(sah.gotra),
			gotra: m.is_head || !sah.gotra ? (m.gotra ?? '') : '',
			sameVatan: !m.is_head && Boolean(sah.native_place),
			vatan: m.is_head || !sah.native_place ? (m.native_place ?? '') : ''
		};
	}

	async function loadPending(id: string) {
		try {
			const detail = (await eventRegistrationApi.adminDetail({ id })).data;
			if (detail.status !== 'payment_pending') {
				pendingError = t(lang, 'fraNotPending');
				return;
			}
			const [first, ...rest] = detail.members; // head first
			head = toPerson(first);
			members = rest.map(toPerson);
		} catch (err) {
			pendingError = parseRegistrationError(err, t(lang, 'fraLoadPendingFailed'));
		} finally {
			pendingLoading = false;
		}
	}

	const headFirstName = $derived(head.firstName.trim() || t(lang, 'fraHead'));
	const isComplimentary = $derived(paymentMode === 'complimentary');
	const totalAmount = $derived(isComplimentary ? 0 : (members.length + 1) * FEE_PER_MEMBER);

	onMount(async () => {
		const optionsRequest = optionApi.list({ lists: ['relation', 'profession', 'gotra'] });

		if (fromId) {
			await loadPending(fromId);
			try {
				options = (await optionsRequest).options;
			} catch {
				optionsError = t(lang, 'frLoadOptionsFailed');
			}
			return;
		}

		try {
			const saved = JSON.parse(localStorage.getItem(DRAFT_KEY) ?? 'null');
			if (saved?.head) {
				head = saved.head;
				members = saved.members ?? [];
				paymentMode = saved.paymentMode ?? '';
				screenshotUrl = saved.screenshotUrl ?? '';
				complimentaryNote = saved.complimentaryNote ?? '';
			}
		} catch {}
		restored = true;

		try {
			options = (await optionsRequest).options;
		} catch {
			optionsError = t(lang, 'frLoadOptionsFailed');
		}
	});

	// Saved on every change so a refresh or closed tab doesn't lose a half-filled form.
	$effect(() => {
		const snapshot = JSON.stringify({
			head,
			members,
			paymentMode,
			screenshotUrl,
			complimentaryNote
		});
		if (!restored || fromId) return;
		try {
			localStorage.setItem(DRAFT_KEY, snapshot);
		} catch {}
	});

	function clearDraft() {
		try {
			localStorage.removeItem(DRAFT_KEY);
		} catch {}
	}

	function clearForm() {
		if (!confirm(t(lang, 'fraClearConfirm'))) return;
		clearDraft();
		head = emptyPerson(true);
		members = [];
		paymentMode = '';
		screenshotUrl = '';
		complimentaryNote = '';
		errors = {};
		paymentError = '';
		formError = '';
	}

	const fmt = (key: DictKey, vars: Record<string, string | number> = {}) =>
		Object.entries(vars).reduce((s, [k, v]) => s.replace(`{${k}}`, String(v)), t(lang, key));

	const fullName = (p: Person) =>
		[p.firstName, p.middleName, p.lastName]
			.map((n) => n.trim())
			.filter(Boolean)
			.join(' ');

	const dobIso = (p: Person) =>
		`${p.dobYear}-${p.dobMonth.padStart(2, '0')}-${p.dobDay.padStart(2, '0')}`;

	// Same rule as the server, which decides the actual charge.
	function ageToday(p: Person) {
		const now = new Date();
		const month = Number(p.dobMonth);
		const day = Number(p.dobDay);
		let age = now.getFullYear() - Number(p.dobYear);
		if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) {
			age -= 1;
		}
		return age;
	}

	const digitsOnly = (value: string, length = 10) => value.replace(/\D/g, '').slice(0, length);
	const noDigits = (value: string) => value.replace(/[0-9૦-૯]/g, '');
	const NOT_IN_NAME = /[^\p{L}\p{M}]/u;
	const cleanName = (value: string) => value.trim().replace(/\.+$/, '').trim();

	function setError(index: number, field: Field, message: string | null) {
		const current = { ...(errors[index] ?? {}) };
		if (message) current[field] = message;
		else delete current[field];
		errors[index] = current;
	}

	function checkName(p: Person, index: number, field: 'firstName' | 'middleName' | 'lastName') {
		return () => {
			if (NOT_IN_NAME.test(cleanName(p[field]))) setError(index, field, t(lang, 'frErrOneWord'));
			else if (errors[index]?.[field] === t(lang, 'frErrOneWord')) setError(index, field, null);
		};
	}

	function validate(p: Person, fields: Field[]): Errors {
		const e: Errors = {};
		const req = t(lang, 'frErrRequired');
		for (const f of fields) {
			switch (f) {
				case 'firstName':
				case 'middleName':
				case 'lastName':
					if (!cleanName(p[f])) e[f] = req;
					else if (NOT_IN_NAME.test(cleanName(p[f]))) e[f] = t(lang, 'frErrOneWord');
					break;
				case 'dob':
					if (!p.dobDay || !p.dobMonth || !p.dobYear) e.dob = t(lang, 'frErrDob');
					else if (ageToday(p) < MIN_AGE) e.dob = t(lang, 'frErrChild');
					break;
				case 'profession':
					if (!p.profession) e.profession = t(lang, 'frErrChoose');
					break;
				case 'relation':
					if (!p.relation) e.relation = t(lang, 'frErrChoose');
					break;
				case 'mobile':
					if (p.ownMobile && !/^\d{10}$/.test(p.mobile)) e.mobile = t(lang, 'frErrMobile');
					break;
				case 'whatsapp':
					if (p.ownMobile && !p.whatsappSame && !/^\d{10}$/.test(p.whatsapp))
						e.whatsapp = t(lang, 'frErrMobile');
					break;
				case 'email':
					if (p.ownEmail && p.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(p.email.trim()))
						e.email = t(lang, 'frErrEmail');
					break;
				case 'address':
					if (!p.sameAddress && !p.address.trim()) e.address = req;
					break;
				case 'city':
					if (!p.sameAddress && !p.city.trim()) e.city = req;
					break;
				case 'pincode':
					if (!p.sameAddress && !/^\d{6}$/.test(p.pincode)) e.pincode = t(lang, 'frErrPincode');
					break;
				case 'gotra':
					if (!p.sameGotra && !p.gotra) e.gotra = t(lang, 'frErrChoose');
					break;
				case 'vatan':
					if (!p.sameVatan && !p.vatan.trim()) e.vatan = req;
					break;
			}
		}
		return e;
	}

	function toMemberInput(p: Person, isHead: boolean): EventRegistration.MemberInput {
		const ownMobile = isHead || p.ownMobile;
		const contact = ownMobile ? p : head;
		return {
			first_name: cleanName(p.firstName),
			middle_name: cleanName(p.middleName),
			surname: cleanName(p.lastName),
			date_of_birth: dobIso(p),
			relation: isHead ? null : p.relation,
			profession: p.profession,
			mobile: contact.mobile,
			whatsapp: contact.whatsappSame ? contact.mobile : contact.whatsapp,
			email: (isHead || p.ownEmail ? p.email : head.email).trim(),
			address: (p.sameAddress ? head.address : p.address).trim(),
			city: (p.sameAddress ? head.city : p.city).trim(),
			pincode: p.sameAddress ? head.pincode : p.pincode,
			gotra: p.sameGotra ? head.gotra : p.gotra,
			native_place: (p.sameVatan ? head.vatan : p.vatan).trim(),
			same_as_head: {
				mobile: !ownMobile,
				email: !isHead && !p.ownEmail,
				address: p.sameAddress,
				gotra: p.sameGotra,
				native_place: p.sameVatan
			}
		};
	}

	function addMember() {
		members.push(emptyPerson(false));
	}

	function removeMember(index: number) {
		const name = fullName(members[index]) || fmt('fraMember', { n: index + 2 });
		if (!confirm(fmt('frRemoveConfirm', { name }))) return;
		members.splice(index, 1);
		// Errors are keyed by position, so shift the ones after the removed member.
		const next: Record<number, Errors> = { 0: errors[0] ?? {} };
		members.forEach((_, i) => {
			next[i + 1] = errors[i < index ? i + 1 : i + 2] ?? {};
		});
		errors = next;
	}

	async function onScreenshotPick(event: Event) {
		const input = event.currentTarget as HTMLInputElement;
		const file = input.files?.[0];
		input.value = '';
		if (!file) return;
		paymentError = '';
		isUploading = true;
		try {
			const form = new FormData();
			form.append('file', file);
			form.append('folder', 'event-payment-screenshots');
			screenshotUrl = (await uploadApi.file({ file: form })).data.fileUrl;
		} catch (err) {
			paymentError = parseRegistrationError(err, t(lang, 'fraUploadFailed'));
		} finally {
			isUploading = false;
		}
	}

	async function onSave(event: SubmitEvent) {
		event.preventDefault();
		formError = '';

		const next: Record<number, Errors> = { 0: validate(head, HEAD_FIELDS) };
		members.forEach((m, i) => (next[i + 1] = validate(m, MEMBER_FIELDS)));
		errors = next;
		paymentError = paymentMode ? '' : t(lang, 'frErrChoose');

		const hasErrors = Object.values(next).some((e) => Object.keys(e).length) || !!paymentError;
		if (hasErrors) {
			await tick();
			document
				.querySelector('.text-red-600')
				?.scrollIntoView({ behavior: 'smooth', block: 'center' });
			return;
		}

		isSaving = true;
		try {
			// A warning only: the admin decides whether it is really the same family.
			const matches = (await eventRegistrationApi.adminCheckMobile({ mobile: head.mobile })).data;
			if (matches.length) {
				duplicates = matches;
				isSaving = false;
				return;
			}
		} catch {
			// The check is only a warning; a failed check shouldn't block saving.
		}
		await save();
	}

	async function save() {
		duplicates = [];
		isSaving = true;
		formError = '';
		try {
			const payload: EventRegistration.AdminCreateInput = {
					members: [toMemberInput(head, true), ...members.map((m) => toMemberInput(m, false))],
					payment_mode: paymentMode as EventRegistration.AdminPaymentMode,
					payment_screenshot_url: paymentMode === 'qr' && screenshotUrl ? screenshotUrl : null,
					complimentary_note: isComplimentary ? complimentaryNote.trim() || null : null
			};
			const res = fromId
				? await eventRegistrationApi.adminMarkPaid({ id: fromId, payload })
				: await eventRegistrationApi.adminCreate({ payload });
			if (!fromId) clearDraft();
			restored = false;
			goto('/event-registrations/' + res.data.id, {
				state: { returnTo: '/event-registrations' }
			});
		} catch (err) {
			formError = parseRegistrationError(err, t(lang, 'fraSaveFailed'));
			isSaving = false;
		}
	}
</script>

{#snippet fieldError(message: string | undefined)}
	{#if message}
		<p class="mt-1 text-sm text-red-600">{message}</p>
	{/if}
{/snippet}

{#snippet sameCheckbox(id: string, checked: boolean, onchange: (value: boolean) => void)}
	<label for={id} class="flex items-center gap-2 text-sm text-gray-700">
		<input
			{id}
			type="checkbox"
			{checked}
			onchange={(e) => onchange((e.currentTarget as HTMLInputElement).checked)}
			class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
		/>
		{fmt('frSameAs', { name: headFirstName })}
	</label>
{/snippet}

{#snippet personFields(p: Person, index: number)}
	{@const isHead = index === 0}
	{@const e = errors[index] ?? {}}
	{@const prefix = `p${index}`}
	<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
		<Input
			id={`${prefix}-first-name`}
			label={t(lang, 'firstName')}
			bind:value={p.firstName}
			onChange={checkName(p, index, 'firstName')}
			onblur={() => (p.firstName = cleanName(p.firstName))}
			error={e.firstName}
			required
		/>
		<Input
			id={`${prefix}-middle-name`}
			label={t(lang, 'middleName')}
			bind:value={p.middleName}
			onChange={checkName(p, index, 'middleName')}
			onblur={() => (p.middleName = cleanName(p.middleName))}
			error={e.middleName}
			required
		/>
		<Input
			id={`${prefix}-last-name`}
			label={t(lang, 'frLastName')}
			bind:value={p.lastName}
			onChange={checkName(p, index, 'lastName')}
			onblur={() => (p.lastName = cleanName(p.lastName))}
			error={e.lastName}
			required
		/>
	</div>

	<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
		<div>
			<label for={`${prefix}-dob-day`} class="mb-1 block text-sm font-medium text-gray-700">
				{t(lang, 'dateOfBirth')} <span class="text-red-500">*</span>
			</label>
			<div class="grid grid-cols-[1fr_1.5fr_1fr] gap-2">
				<Select id={`${prefix}-dob-day`} bind:value={p.dobDay} options={dayOptions} />
				<Select id={`${prefix}-dob-month`} bind:value={p.dobMonth} options={monthOptions} />
				<Select id={`${prefix}-dob-year`} bind:value={p.dobYear} options={yearOptions} />
			</div>
			{@render fieldError(e.dob)}
		</div>
		{#if !isHead}
			<Select
				id={`${prefix}-relation`}
				label={fmt('frRelationWith', {
					member: p.firstName.trim() || t(lang, 'frThisMember'),
					head: headFirstName
				})}
				bind:value={p.relation}
				options={relationOptions}
				error={e.relation}
				required
			/>
		{/if}
		<Select
			id={`${prefix}-profession`}
			label={t(lang, 'frProfession')}
			bind:value={p.profession}
			options={professionOptions}
			error={e.profession}
			required
		/>
	</div>

	<div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
		<div class="space-y-2">
			{#if !isHead}
				{@render sameCheckbox(`${prefix}-same-mobile`, !p.ownMobile, (v) => (p.ownMobile = !v))}
			{/if}
			{#if p.ownMobile}
				<Input
					id={`${prefix}-mobile`}
					label={t(lang, 'frMobile')}
					type="tel"
					inputmode="numeric"
					maxlength={10}
					bind:value={p.mobile}
					onChange={() => (p.mobile = digitsOnly(p.mobile))}
					error={e.mobile}
					required
				/>
				<label for={`${prefix}-wa-same`} class="flex items-center gap-2 text-sm text-gray-700">
					<input
						id={`${prefix}-wa-same`}
						type="checkbox"
						bind:checked={p.whatsappSame}
						class="h-4 w-4 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
					/>
					{t(lang, 'fraWhatsappSame')}
				</label>
			{/if}
		</div>
		{#if p.ownMobile && !p.whatsappSame}
			<Input
				id={`${prefix}-whatsapp`}
				label={t(lang, 'frWhatsapp')}
				type="tel"
				inputmode="numeric"
				maxlength={10}
				bind:value={p.whatsapp}
				onChange={() => (p.whatsapp = digitsOnly(p.whatsapp))}
				error={e.whatsapp}
				required
			/>
		{/if}
		<div class="space-y-2">
			{#if !isHead}
				{@render sameCheckbox(`${prefix}-same-email`, !p.ownEmail, (v) => (p.ownEmail = !v))}
			{/if}
			{#if p.ownEmail}
				<Input
					id={`${prefix}-email`}
					label={t(lang, 'frEmailOptional')}
					type="email"
					inputmode="email"
					bind:value={p.email}
					onblur={() => (p.email = p.email.trim())}
					error={e.email}
				/>
			{/if}
		</div>
	</div>

	<div class="space-y-2">
		{#if !isHead}
			{@render sameCheckbox(`${prefix}-same-address`, p.sameAddress, (v) => (p.sameAddress = v))}
		{/if}
		{#if !p.sameAddress}
			<div class="grid grid-cols-1 gap-3 sm:grid-cols-[2fr_1fr_1fr]">
				<div>
					<label for={`${prefix}-address`} class="mb-1 block text-sm font-medium text-gray-700">
						{t(lang, 'frAddress')} <span class="text-red-500">*</span>
					</label>
					<textarea
						id={`${prefix}-address`}
						rows="1"
						bind:value={p.address}
						onblur={() => (p.address = p.address.trim())}
						class="w-full resize-y rounded-md border px-3 py-2 text-base text-gray-900 focus:ring-2 focus:ring-blue-500 focus:outline-none sm:text-sm {e.address
							? 'border-red-500'
							: 'border-gray-300'}"
					></textarea>
					{@render fieldError(e.address)}
				</div>
				<Input
					id={`${prefix}-city`}
					label={t(lang, 'frCity')}
					bind:value={p.city}
					onChange={() => (p.city = noDigits(p.city))}
					onblur={() => (p.city = p.city.trim())}
					error={e.city}
					required
				/>
				<Input
					id={`${prefix}-pincode`}
					label={t(lang, 'frPincode')}
					type="tel"
					inputmode="numeric"
					maxlength={6}
					bind:value={p.pincode}
					onChange={() => (p.pincode = digitsOnly(p.pincode, 6))}
					error={e.pincode}
					required
				/>
			</div>
		{/if}
	</div>

	<div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
		<div class="space-y-2">
			{#if !isHead}
				{@render sameCheckbox(`${prefix}-same-gotra`, p.sameGotra, (v) => (p.sameGotra = v))}
			{/if}
			{#if !p.sameGotra}
				<Select
					id={`${prefix}-gotra`}
					label={t(lang, 'gotra')}
					bind:value={p.gotra}
					options={gotraOptions}
					error={e.gotra}
					required
				/>
			{/if}
		</div>
		<div class="space-y-2">
			{#if !isHead}
				{@render sameCheckbox(`${prefix}-same-vatan`, p.sameVatan, (v) => (p.sameVatan = v))}
			{/if}
			{#if !p.sameVatan}
				<Input
					id={`${prefix}-vatan`}
					label={t(lang, 'frVatan')}
					bind:value={p.vatan}
					onChange={() => (p.vatan = noDigits(p.vatan))}
					onblur={() => (p.vatan = p.vatan.trim())}
					error={e.vatan}
					required
				/>
			{/if}
		</div>
	</div>
{/snippet}

<div class="mx-auto flex h-full w-full max-w-5xl flex-col">
	<div class="flex flex-shrink-0 flex-wrap items-center gap-2 border-b border-gray-200 py-2">
		<h1 class="text-base font-semibold text-gray-900">
			{fromId ? t(lang, 'fraMarkPaidTitle') : t(lang, 'fraTitle')}
		</h1>
		{#if !fromId}
			<div class="ml-auto">
				<Button variant="secondary" size="sm" onclick={clearForm}>{t(lang, 'fraClearForm')}</Button
				>
			</div>
		{/if}
	</div>

	{#if pendingLoading}
		<div class="flex flex-1 items-center justify-center">
			<div
				class="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-blue-600 border-r-transparent"
			></div>
		</div>
	{:else if pendingError}
		<div class="flex flex-1 flex-col items-center justify-center gap-3">
			<p class="text-sm font-medium text-gray-900">{pendingError}</p>
			<Button variant="secondary" size="sm" onclick={() => goto('/event-registrations/' + fromId)}
				>Back to registration</Button
			>
		</div>
	{:else}
	{#if fromId}
		<p class="mt-2 rounded-md border border-blue-200 bg-blue-50 p-2 text-sm text-blue-800">
			{t(lang, 'fraMarkPaidHint')}
		</p>
	{/if}

	<form onsubmit={onSave} novalidate class="flex min-h-0 flex-1 flex-col">
		<!-- Only this part scrolls, so the Save bar below never has content or a scrollbar over it. -->
		<div class="min-h-0 flex-1 space-y-3 overflow-y-auto py-3">
			{#if optionsError}
				<p class="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
					{optionsError}
				</p>
			{/if}

			<Card title={t(lang, 'fraHead')}>
				<div class="space-y-3">
					{@render personFields(head, 0)}
				</div>
			</Card>

			{#each members as m, i (i)}
				<Card>
					<div class="space-y-3">
						<div class="flex items-center gap-2 border-b pb-1.5">
							<h2 class="min-w-0 flex-1 truncate text-lg font-semibold text-gray-900">
								{fmt('fraMember', { n: i + 2 })}{fullName(m) ? ` · ${fullName(m)}` : ''}
							</h2>
							<Button variant="secondary" size="sm" onclick={() => removeMember(i)}>
								<span class="flex items-center gap-1 text-red-600">
									<Trash2 class="h-4 w-4" />
									{t(lang, 'regRemove')}
								</span>
							</Button>
						</div>
						{@render personFields(m, i + 1)}
					</div>
				</Card>
			{/each}

			<button
				type="button"
				onclick={addMember}
				class="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-blue-400 bg-white px-3 py-2.5 text-sm font-semibold text-blue-700 hover:bg-blue-50"
			>
				<Plus class="h-4 w-4" />
				{t(lang, 'frAddMember')}
			</button>

			<Card>
				<div class="space-y-3">
					<div>
						<p class="mb-1 block text-sm font-medium text-gray-700">
							{t(lang, 'fraPaidBy')} <span class="text-red-500">*</span>
						</p>
						<div class="flex flex-wrap gap-2">
							{#each [['qr', t(lang, 'fraQr')], ['cash', t(lang, 'fraCash')], ['complimentary', t(lang, 'fraComplimentary')]] as const as [value, label] (value)}
								<Button
									variant={paymentMode === value ? 'choiceSelected' : 'choice'}
									size="sm"
									onclick={() => (paymentMode = value)}
								>
									{label}
								</Button>
							{/each}
						</div>
					</div>

					{#if paymentMode === 'qr'}
						<div>
							<label for="payment-screenshot" class="mb-1 block text-sm font-medium text-gray-700">
								{t(lang, 'fraScreenshot')}
							</label>
							{#if screenshotUrl}
								<ImageViewer
									src={screenshotUrl}
									alt={t(lang, 'fraScreenshot')}
									thumbnailSize="large"
									removeImage={() => (screenshotUrl = '')}
								/>
							{:else}
								<!-- Same upload box as the other upload fields in the app. -->
								<label
									for="payment-screenshot"
									class="flex w-full cursor-pointer items-center justify-center rounded-md border-2 border-dashed border-gray-300 px-4 py-6 transition-colors hover:border-gray-400"
								>
									<div class="text-center">
										<Upload class="mx-auto h-8 w-8 text-gray-400" />
										<p class="mt-2 text-sm text-gray-600">
											{isUploading ? t(lang, 'fraUploading') : t(lang, 'fraUploadHint')}
										</p>
										<p class="mt-1 text-xs text-gray-500">{t(lang, 'fraUploadTypes')}</p>
									</div>
								</label>
								<input
									id="payment-screenshot"
									type="file"
									class="hidden"
									accept=".jpg,.jpeg,.png"
									disabled={isUploading}
									onchange={onScreenshotPick}
								/>
							{/if}
						</div>
					{/if}

					{#if isComplimentary}
						<Input
							id="complimentary-note"
							label={t(lang, 'fraComplimentaryNote')}
							bind:value={complimentaryNote}
							maxlength={200}
						/>
					{/if}
					{@render fieldError(paymentError)}
				</div>
			</Card>
		</div>

		<div class="flex-shrink-0 space-y-2 border-t border-gray-200 bg-white px-1 py-3">
			{#if formError}
				<p class="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-800">
					{formError}
				</p>
			{/if}
			<div class="flex items-center justify-between gap-3">
				<p class="font-semibold text-gray-900">
					{t(lang, 'frTotal')}: ₹{totalAmount}
				</p>
				<Button type="submit" disabled={isSaving || isUploading}>
					{isSaving
						? t(lang, 'fraSaving')
						: isComplimentary
							? t(lang, 'fraSaveComplimentary')
							: fmt('fraSave', { amount: totalAmount })}
				</Button>
			</div>
		</div>
	</form>
	{/if}
</div>

<Modal
	open={duplicates.length > 0}
	onClose={() => (duplicates = [])}
	title={t(lang, 'fraDuplicateTitle')}
>
	<p class="text-sm text-gray-700">{fmt('fraDuplicateText', { mobile: head.mobile })}</p>
	<ul class="mt-2 space-y-1 text-sm text-gray-900">
		{#each duplicates as d (d.id)}
			<li>
				<a href={'/event-registrations/' + d.id} target="_blank" class="text-blue-600 hover:underline"
					>{d.head_name}</a
				>
				· {d.member_count} {t(lang, 'frMembers')}{d.paid_at ? ` · ${formatDate(d.paid_at)}` : ''}
			</li>
		{/each}
	</ul>
	<div class="mt-4 grid grid-cols-2 gap-3">
		<Button variant="secondary" onclick={() => (duplicates = [])}>{t(lang, 'cancel')}</Button>
		<Button onclick={save}>{t(lang, 'fraSaveAnyway')}</Button>
	</div>
</Modal>
