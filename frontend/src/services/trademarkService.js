import axios from './api';

class TrademarkService {
  async checkSimilarity(trademarkId) {
    try {
      const response = await axios.get(`/api/trademarks/${trademarkId}/similarity`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error checking trademark similarity');
    }
  }

  async uploadTrademark(formData) {
    try {
      const response = await axios.post('/api/trademarks', formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error uploading trademark');
    }
  }

  async getTrademarkDetails(trademarkId) {
    try {
      const response = await axios.get(`/api/trademarks/${trademarkId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error fetching trademark details');
    }
  }

  async checkExistingTrademark(trademarkData) {
    try {
      const response = await axios.post('/api/trademarks/check-existing', trademarkData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.error || 'Error checking existing trademarks');
    }
  }
}

export default new TrademarkService();
