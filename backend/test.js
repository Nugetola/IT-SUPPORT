const http = require('http');

const data = JSON.stringify({
  fullName: "Test User",
  email: "test@test.com",
  branch: "BOLE BRANCH",
  title: "Test Issue",
  description: "Test description",
  category: "Hardware issue",
  priority: "medium"
});

const options = {
  hostname: 'localhost',
  port: 5000,
  path: '/api/v1/tickets/public',
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'Content-Length': data.length
  }
};

const req = http.request(options, (res) => {
  let body = '';
  res.on('data', (chunk) => body += chunk);
  res.on('end', () => console.log(JSON.parse(body)));
});

req.write(data);
req.end();