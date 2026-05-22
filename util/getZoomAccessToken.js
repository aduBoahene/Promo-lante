const axios = require('axios');

async function getAccessToken() {
    const tokenUrl = 'https://zoom.us/oauth/token';
    try {
        const response = await axios.post(
            tokenUrl,
            new URLSearchParams({
                grant_type: 'account_credentials',
                account_id: process.env.ZOOM_ACCOUNT_ID
            }).toString(),
            {
                headers: {
                    'Authorization': `Basic ${Buffer.from(`${process.env.ZOOM_CLIENT_ID}:${process.env.ZOOM_CLIENT_SECRET}`).toString('base64')}`,
                    'Content-Type': 'application/x-www-form-urlencoded'
                }
            }
        );
        return response.data.access_token;
    } catch (error) {
        console.error('Error fetching access token:', error.response?.data || error.message);
        throw new Error('Unable to fetch access token.');
    }
}

module.exports = getAccessToken;  // Export the function
