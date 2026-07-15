const axios = require('axios');

async function testCreateStaff() {
    try {
        console.log('Testing Admin Staff Creation...');
        const response = await axios.post('http://localhost:5000/api/auth/create-staff', {
            fullName: 'Test User',
            email: 'testuser@example.com',
            department: 'Housekeeping',
            staffId: 'TEST-001'
        });
        console.log('Success:', response.data);
    } catch (error) {
        console.error('Error:', error.response ? error.response.data : error.message);
    }
}

testCreateStaff();
