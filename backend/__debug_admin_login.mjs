import fetch from 'node-fetch';

const url = 'http://localhost:5000/api/auth/login';
const res = await fetch(url, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'admin@example.com', password: 'admin123' })
});
console.log('status', res.status);
const json = await res.json().catch(async () => ({ text: await res.text() }));
console.log(json);
if (res.ok) {
  const meRes = await fetch('http://localhost:5000/api/auth/me', {
    headers: { Authorization: `Bearer ${json.token}` }
  });
  console.log('/me status', meRes.status);
  console.log(await meRes.json());
}
