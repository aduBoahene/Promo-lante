const {
    ZOOM_CLIENT_ID,
    ZOOM_CLIENT_SECRET,
    ZOOM_REDIRECT_URI,
  } = process.env;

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

// Route: Create Zoom Meeting
// app.post('/api/zoom/create-meeting', async (req, res) => {
    const createZoomCall = async (req, res) => {
    try {
        const accessToken = await getAccessToken();

        const {meetingTitle, meetingTime, meetingDuration} = req.body
        
        console.log("access token", meetingDuration, meetingTime, meetingTitle);

        // Add detailed logging for the meeting creation request
        console.log('Attempting to create meeting with token:', accessToken.substring(0, 10) + '...');

        const meetingResponse = await axios.post(
            'https://api.zoom.us/v2/users/me/meetings',
            {
                "topic": meetingTitle,//"saturday meeting for tomorrow",
                "type": 2,
                "start_time": meetingTime,//"2024-01-18T10:00:00Z",//from FR
                "duration": meetingDuration,//60,//from FR
                "timezone": "UTC",
                "settings": {
                    "host_video": true,
                    "participant_video": true,
                    "join_before_host": false,
                    "mute_upon_entry": true,
                    "waiting_room": true
                }
            },
            {
                headers: {
                    'Authorization': `Bearer ${accessToken}`,
                    'Content-Type': 'application/json',
                }
            }
        );

        console.log('Meeting creation successful:', meetingResponse.data);
        res.json(meetingResponse.data);
    } catch (error) {
        // Enhanced error logging
        console.error('Detailed error creating meeting:', {
            status: error.response?.status,
            statusText: error.response?.statusText,
            data: error.response?.data,
            headers: error.response?.headers,
            message: error.message
        });

        res.status(error.response?.status || 500).json({
            error: 'Failed to create meeting',
            details: error.response?.data || error.message,
            code: error.response?.status
        });
    }
}

//const createZoomMeeting = async 
module.exports = {
    createZoomCall
}