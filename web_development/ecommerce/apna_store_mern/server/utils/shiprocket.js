const axios = require('axios');

let shiprocketToken = null;

const getShiprocketToken = async () => {
  if (shiprocketToken) return shiprocketToken;

  const res = await axios.post('https://apiv2.shiprocket.in/v1/external/auth/login', {
    email: 'your_shiprocket_email',
    password: 'your_shiprocket_password',
  });

  shiprocketToken = res.data.token;
  return shiprocketToken;
};

module.exports = { getShiprocketToken };
