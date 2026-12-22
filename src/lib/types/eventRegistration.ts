export namespace EventRegistration {
	export type Status = 'payment_pending' | 'paid';
	export type Source = 'online' | 'admin';
	export type AdminPaymentMode = 'qr' | 'cash' | 'complimentary';

	export type SameAsHead = {
		mobile: boolean;
		email: boolean;
		address: boolean;
		gotra: boolean;
		native_place: boolean;
	};

	export type MemberInput = {
		first_name: string;
		middle_name: string;
		surname: string;
		date_of_birth: string;
		relation: string | null;
		profession: string;
		mobile: string;
		whatsapp: string;
		email: string | null;
		address: string;
		city: string;
		pincode: string;
		gotra: string;
		native_place: string;
		same_as_head: SameAsHead;
	};

	export type Member = Omit<MemberInput, 'same_as_head'> & {
		id: string;
		is_head: boolean;
		fee: number;
		checked_in_at: string | null;
	};

	export type Data = {
		id: string;
		status: Status;
		total_amount: number;
		paid_at: string | null;
		members: Member[];
	};

	export type OrderResponse = {
		token: string;
		key: string;
		razorpay_order_id: string;
		amount: number;
		currency: string;
		total_amount: number;
		prefill: { name: string; email?: string; contact: string };
	};

	export type AdminFilter = Status | 'all';

	export type AdminListRow = {
		id: string;
		status: Status;
		head: { name: string; mobile: string; city: string };
		member_count: number;
		checked_in_count: number;
		total_amount: number;
		paid_at: string | null;
		created_at: string;
		source: Source;
		payment_mode: AdminPaymentMode | null;
	};

	export type AdminSummary = {
		paid_families: number;
		paid_members: number;
		amount_collected: number;
		razorpay_amount: number;
		qr_amount: number;
		cash_amount: number;
		pending_families: number;
		pending_members: number;
		checked_in_members: number;
	};

	export type AdminListResponse = {
		success: boolean;
		data: AdminListRow[];
		page: number;
		limit: number;
		total: number;
		counts: Partial<Record<AdminFilter, number>>;
		summary: AdminSummary;
	};

	export type AdminDetail = Data & {
		created_at: string;
		razorpay_order_id: string | null;
		razorpay_payment_id: string | null;
		source: Source;
		payment_mode: AdminPaymentMode | null;
		payment_screenshot_url: string | null;
		complimentary_note: string | null;
		added_by: string | null;
		marked_paid_by: string | null;
		members: (Member & { same_as_head?: Partial<SameAsHead> })[];
	};

	export type AdminExportRow = Member & {
		registration_id: string;
		registration_status: Status;
		head_name: string;
		paid_at: string | null;
		source: Source;
		payment_mode: AdminPaymentMode | null;
		complimentary_note: string | null;
	};

	export type AdminCreateInput = {
		members: MemberInput[];
		payment_mode: AdminPaymentMode;
		payment_screenshot_url: string | null;
		complimentary_note?: string | null;
	};

	export type MobileMatch = {
		id: string;
		head_name: string;
		member_count: number;
		paid_at: string | null;
	};

	export type DistrictMember = {
		id: string;
		registration_id: string;
		name: string;
		head_name: string;
		city: string;
		pincode: string;
	};

	// district and state are null for pincodes not in the India Post directory.
	export type DistrictGroup = {
		district: string | null;
		state: string | null;
		members: DistrictMember[];
	};

	export type VerifyPayload = {
		razorpay_order_id: string;
		razorpay_payment_id: string;
		razorpay_signature: string;
	};
}
