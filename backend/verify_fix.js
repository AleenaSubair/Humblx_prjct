const authController = require('./controllers/authController');
console.log('Exported handlers:', Object.keys(authController));
if (typeof authController.getProfile === 'function') {
    console.log('SUCCESS: getProfile is a function.');
} else {
    console.log('FAILURE: getProfile is missing or not a function.');
}
