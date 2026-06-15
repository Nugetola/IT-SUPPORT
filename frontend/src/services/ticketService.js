// ============================================================
// Ticket Service
// ============================================================

import api from './api';

const ticketService = {
    /**
     * Create new ticket
     */
    createTicket: async (ticketData) => {
        const formData = new FormData();

        Object.entries(ticketData).forEach(([key, value]) => {
            if (key === 'files') {
                return;
            }

            if (value !== undefined && value !== null && value !== '') {
                formData.append(key, value);
            }
        });

        (ticketData.files || []).forEach((file) => {
            formData.append('files', file);
        });

        const response = await api.post('/tickets', formData, {
            headers: {
                'Content-Type': 'multipart/form-data'
            }
        });
        return response.data;
    },

    /**
     * Get all tickets
     */
    getAllTickets: async (params) => {
        const response = await api.get('/tickets', { params });
        return response.data;
    },

    /**
     * Get ticket by ID
     */
    getTicket: async (ticketId) => {
        const response = await api.get(`/tickets/${ticketId}`);
        return response.data;
    },

    /**
     * Update ticket
     */
    updateTicket: async (ticketId, updateData) => {
        const response = await api.put(`/tickets/${ticketId}`, updateData);
        return response.data;
    },

    /**
     * Assign ticket to agent
     */
    assignTicket: async (ticketId, agentId) => {
        const response = await api.post(`/tickets/${ticketId}/assign`, { agentId });
        return response.data;
    },

    /**
     * Close ticket
     */
    closeTicket: async (ticketId, resolutionNotes) => {
        const response = await api.post(`/tickets/${ticketId}/close`, { resolutionNotes });
        return response.data;
    },

    /**
     * Get ticket statistics
     */
    getStatistics: async () => {
        const response = await api.get('/tickets/stats/overview');
        return response.data;
    },

    getDashboardSummary: async () => {
        const response = await api.get('/tickets/dashboard/summary');
        return response.data;
    },

    getHistory: async (ticketId) => {
        const response = await api.get(`/tickets/${ticketId}/history`);
        return response.data;
    },

    acceptTicket: async (ticketId) => {
        const response = await api.post(`/tickets/${ticketId}/accept`);
        return response.data;
    },

    /**
     * Delete ticket
     */
    deleteTicket: async (ticketId) => {
        const response = await api.delete(`/tickets/${ticketId}`);
        return response.data;
    }
};

export default ticketService;
