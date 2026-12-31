import axios from '$lib/config/axios';
import type { EventRegistration } from '$lib/types/eventRegistration';

class EventRegistrationApi {
	async createOrder({
		token,
		members
	}: {
		token: string | null;
		members: EventRegistration.MemberInput[];
	}): Promise<EventRegistration.OrderResponse> {
		const response = await axios.post('/api/event-registration/order', { token, members });
		return response.data;
	}

	async verifyPayment({
		token,
		payload
	}: {
		token: string;
		payload: EventRegistration.VerifyPayload;
	}): Promise<{ status: 'submitted' | 'processing' | 'needs_review' }> {
		const response = await axios.post('/api/event-registration/verify-payment', {
			token,
			...payload
		});
		return response.data;
	}

	async pass({ token }: { token: string }): Promise<{ registration: EventRegistration.Data }> {
		const response = await axios.get('/api/event-registration/pass', { params: { token } });
		return response.data;
	}

	async adminList({
		params
	}: {
		params: {
			status: EventRegistration.AdminFilter;
			search?: string;
			page: number;
			limit: number;
		};
	}): Promise<EventRegistration.AdminListResponse> {
		const response = await axios.get('/api/admin/event-registrations', { params });
		return response.data;
	}

	async adminDetail({
		id
	}: {
		id: string;
	}): Promise<{ success: boolean; data: EventRegistration.AdminDetail }> {
		const response = await axios.get(`/api/admin/event-registrations/${id}`);
		return response.data;
	}

	async adminExport({
		params
	}: {
		params: { status: EventRegistration.AdminFilter; search?: string };
	}): Promise<{ success: boolean; data: EventRegistration.AdminExportRow[] }> {
		const response = await axios.get('/api/admin/event-registrations/export', { params });
		return response.data;
	}

	async adminDistricts({
		params
	}: {
		params: { status: EventRegistration.AdminFilter };
	}): Promise<{ success: boolean; data: EventRegistration.DistrictGroup[] }> {
		const response = await axios.get('/api/admin/event-registrations/districts', { params });
		return response.data;
	}

	async adminCreate({
		payload
	}: {
		payload: EventRegistration.AdminCreateInput;
	}): Promise<{ success: boolean; data: { id: string } }> {
		const response = await axios.post('/api/admin/event-registrations', payload);
		return response.data;
	}

	async adminMarkPaid({
		id,
		payload
	}: {
		id: string;
		payload: EventRegistration.AdminCreateInput;
	}): Promise<{ success: boolean; data: { id: string } }> {
		const response = await axios.post(`/api/admin/event-registrations/${id}/mark-paid`, payload);
		return response.data;
	}

	async adminHide({ id }: { id: string }): Promise<{ success: boolean; data: { id: string } }> {
		const response = await axios.post(`/api/admin/event-registrations/${id}/hide`);
		return response.data;
	}

	async adminCheckMobile({
		mobile
	}: {
		mobile: string;
	}): Promise<{ success: boolean; data: EventRegistration.MobileMatch[] }> {
		const response = await axios.get('/api/admin/event-registrations/check-mobile', {
			params: { mobile }
		});
		return response.data;
	}

	async checkinDetail({
		token
	}: {
		token: string;
	}): Promise<{ success: boolean; data: EventRegistration.Data }> {
		const response = await axios.get(`/api/admin/event-registrations/checkin/${token}`);
		return response.data;
	}

	async checkin({
		token,
		memberIds
	}: {
		token: string;
		memberIds: string[];
	}): Promise<{ success: boolean; data: EventRegistration.Data }> {
		const response = await axios.post(`/api/admin/event-registrations/checkin/${token}`, {
			member_ids: memberIds
		});
		return response.data;
	}
}

const eventRegistrationApi = new EventRegistrationApi();
export default eventRegistrationApi;
