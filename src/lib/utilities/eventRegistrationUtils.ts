import type { EventRegistration } from '$lib/types/eventRegistration';

export const EVENT_REGISTRATION_FILTERS: { key: EventRegistration.AdminFilter; label: string }[] = [
	{ key: 'paid', label: 'Paid' },
	{ key: 'payment_pending', label: 'Payment pending' },
	{ key: 'all', label: 'All' }
];

const STATUS_CLASSES: Record<EventRegistration.Status, string> = {
	paid: 'bg-green-50 text-green-700 ring-green-200',
	payment_pending: 'bg-amber-50 text-amber-700 ring-amber-200'
};

const PILL_BASE =
	'inline-flex items-center rounded px-1.5 py-[1px] text-[11px] font-medium ring-1 ring-inset';

// A complimentary pass is stored as paid (check-in and the WhatsApp pass rely on that) but is
// shown as "Complimentary" wherever a status is displayed. Pass the payment mode to get that.
const isComplimentary = (
	status: EventRegistration.Status,
	mode?: EventRegistration.AdminPaymentMode | null
) => status === 'paid' && mode === 'complimentary';

export function eventStatusLabel(
	status: EventRegistration.Status,
	mode?: EventRegistration.AdminPaymentMode | null
): string {
	if (isComplimentary(status, mode)) return 'Complimentary';
	return EVENT_REGISTRATION_FILTERS.find((s) => s.key === status)?.label ?? status;
}

export function eventStatusPill(
	status: EventRegistration.Status,
	mode?: EventRegistration.AdminPaymentMode | null
): string {
	if (isComplimentary(status, mode)) {
		return `${PILL_BASE} bg-purple-50 text-purple-700 ring-purple-200`;
	}
	return `${PILL_BASE} ${STATUS_CLASSES[status] ?? 'bg-gray-50 text-gray-700 ring-gray-200'}`;
}

// Marks forms an admin filled after a QR or cash payment.
export const ADMIN_SOURCE_PILL = `${PILL_BASE} bg-blue-50 text-blue-700 ring-blue-200`;

export function eventPaymentLabel(
	source: EventRegistration.Source,
	mode: EventRegistration.AdminPaymentMode | null
): string {
	// An online form an admin marked paid has a mode too; no mode means Razorpay.
	if (mode === 'complimentary') return 'Complimentary';
	if (mode === 'cash') return 'Cash';
	if (mode === 'qr') return 'QR';
	return source === 'admin' ? 'QR' : 'Razorpay';
}
