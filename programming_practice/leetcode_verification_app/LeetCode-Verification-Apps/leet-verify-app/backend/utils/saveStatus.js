const fs = require('fs');
const path = require('path');

const saveStatus = (data) => {
  const filePath = path.join(__dirname, '..', 'status.json');
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
  console.log('✅ status.json updated');
};

module.exports = saveStatus;
