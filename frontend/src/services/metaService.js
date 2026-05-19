import api from './api';

const metaService = {
    getMeta: async () => {
        const response = await api.get('/meta');
        return response.data;
    }
};

export default metaService;
