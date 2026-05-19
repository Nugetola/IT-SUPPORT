// ============================================================
// Comment Service
// ============================================================

import api from './api';

const commentService = {
    /**
     * Add comment to ticket
     */
    addComment: async (ticketId, commentData) => {
        const response = await api.post(`/tickets/${ticketId}/comments`, commentData);
        return response.data;
    },

    /**
     * Get ticket comments
     */
    getComments: async (ticketId) => {
        const response = await api.get(`/tickets/${ticketId}/comments`);
        return response.data;
    },

    /**
     * Update comment
     */
    updateComment: async (ticketId, commentId, commentData) => {
        const response = await api.put(
            `/tickets/${ticketId}/comments/${commentId}`,
            commentData
        );
        return response.data;
    },

    /**
     * Delete comment
     */
    deleteComment: async (ticketId, commentId) => {
        const response = await api.delete(`/tickets/${ticketId}/comments/${commentId}`);
        return response.data;
    },

    /**
     * Upload attachment
     */
    uploadAttachment: async (ticketId, file) => {
        const formData = new FormData();
        formData.append('file', file);

        const response = await api.post(
            `/tickets/${ticketId}/comments/attachments/upload`,
            formData,
            {
                headers: {
                    'Content-Type': 'multipart/form-data'
                }
            }
        );
        return response.data;
    },

    /**
     * Get attachments
     */
    getAttachments: async (ticketId) => {
        const response = await api.get(`/tickets/${ticketId}/comments/attachments/list`);
        return response.data;
    },

    /**
     * Download attachment
     */
    downloadAttachment: async (ticketId, attachmentId) => {
        const response = await api.get(
            `/tickets/${ticketId}/comments/attachments/${attachmentId}/download`,
            { responseType: 'blob' }
        );
        return response.data;
    },

    /**
     * Delete attachment
     */
    deleteAttachment: async (ticketId, attachmentId) => {
        const response = await api.delete(
            `/tickets/${ticketId}/comments/attachments/${attachmentId}`
        );
        return response.data;
    }
};

export default commentService;
