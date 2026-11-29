export namespace Family {
	export type MemberSummary = {
		id: string;
		member_id: string;
		first_name?: string;
		middle_name?: string;
		surname?: string;
		name: string;
		status: string;
		outstanding_amount?: number;
		mobile?: string;
		address?: string;
		club_id?: string | null;
		has_pin?: boolean;
		must_change_pin?: boolean;
		locked?: boolean;
		pin_attempts?: number;
		dob_is_placeholder?: boolean;
		entry_date?: string;
	};

	// Computed by the backend; amount > 0 due, < 0 credit, 0 settled.
	export type Due = {
		amount: number;
		member_ids: string[];
		from_all_members: boolean;
	};

	export type ListItem = {
		clubId: string;
		managerId: string | null;
		memberCount: number;
		members: MemberSummary[];
		family_due: Due;
	};

	export type Detail = {
		clubId: string;
		managerId: string | null;
		members: MemberSummary[];
		family_due: Due;
		addable: MemberSummary[];
	};

	export type NeedsHeadItem = {
		clubId: string;
		managerId: string | null;
		currentHead: MemberSummary;
		suggestedHead: MemberSummary;
		members: MemberSummary[];
	};

	export type MeResponse = {
		success: boolean;
		family: {
			clubId: string;
			isHead: boolean;
			headId: string;
			members: MemberSummary[];
			family_due: Due;
		} | null;
	};
}
