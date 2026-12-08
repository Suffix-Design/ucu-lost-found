const fs = require('fs');
let s = fs.readFileSync('server.js', 'utf8');
s = s.replace(/role: user\.role, role: user\.role/g, "role: user.role, token: 'user-' + user.id");
s = s.replace(/role: user\.role \}/g, "role: user.role, token: 'user-' + user.id }");
fs.writeFileSync('server.js', s);
console.log('TOKEN PATCHED:', s.includes("token: 'user-'"));