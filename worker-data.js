// Data initialization script for Cloudflare Workers KV storage
// This script can be run once to populate initial data

const initialProxies = [
  {
    id: '1',
    ip: '192.168.1.1',
    port: 8080,
    country: 'United States',
    countryCode: 'US',
    isp: 'Comcast',
    latency: 45,
    status: 'online',
    createdAt: '2024-01-15T10:30:00.000Z'
  },
  {
    id: '2',
    ip: '192.168.1.2',
    port: 8081,
    country: 'Singapore',
    countryCode: 'SG',
    isp: 'Singtel',
    latency: 23,
    status: 'online',
    createdAt: '2024-01-15T10:31:00.000Z'
  },
  {
    id: '3',
    ip: '192.168.1.3',
    port: 8082,
    country: 'Japan',
    countryCode: 'JP',
    isp: 'NTT',
    latency: 67,
    status: 'offline',
    createdAt: '2024-01-15T10:32:00.000Z'
  },
  {
    id: '4',
    ip: '192.168.1.4',
    port: 8083,
    country: 'Germany',
    countryCode: 'DE',
    isp: 'Deutsche Telekom',
    latency: 89,
    status: 'online',
    createdAt: '2024-01-15T10:33:00.000Z'
  },
  {
    id: '5',
    ip: '192.168.1.5',
    port: 8084,
    country: 'United Kingdom',
    countryCode: 'GB',
    isp: 'BT',
    latency: 56,
    status: 'checking',
    createdAt: '2024-01-15T10:34:00.000Z'
  },
  {
    id: '6',
    ip: '192.168.1.6',
    port: 8085,
    country: 'France',
    countryCode: 'FR',
    isp: 'Orange',
    latency: 78,
    status: 'online',
    createdAt: '2024-01-15T10:35:00.000Z'
  },
  {
    id: '7',
    ip: '192.168.1.7',
    port: 8086,
    country: 'Canada',
    countryCode: 'CA',
    isp: 'Rogers',
    latency: 92,
    status: 'online',
    createdAt: '2024-01-15T10:36:00.000Z'
  },
  {
    id: '8',
    ip: '192.168.1.8',
    port: 8087,
    country: 'Australia',
    countryCode: 'AU',
    isp: 'Telstra',
    latency: 145,
    status: 'online',
    createdAt: '2024-01-15T10:37:00.000Z'
  },
  {
    id: '9',
    ip: '192.168.1.9',
    port: 8088,
    country: 'Netherlands',
    countryCode: 'NL',
    isp: 'KPN',
    latency: 34,
    status: 'online',
    createdAt: '2024-01-15T10:38:00.000Z'
  },
  {
    id: '10',
    ip: '192.168.1.10',
    port: 8089,
    country: 'South Korea',
    countryCode: 'KR',
    isp: 'KT',
    latency: 28,
    status: 'online',
    createdAt: '2024-01-15T10:39:00.000Z'
  },
  {
    id: '11',
    ip: '192.168.1.11',
    port: 8090,
    country: 'Sweden',
    countryCode: 'SE',
    isp: 'Telia',
    latency: 67,
    status: 'offline',
    createdAt: '2024-01-15T10:40:00.000Z'
  },
  {
    id: '12',
    ip: '192.168.1.12',
    port: 8091,
    country: 'Switzerland',
    countryCode: 'CH',
    isp: 'Swisscom',
    latency: 45,
    status: 'online',
    createdAt: '2024-01-15T10:41:00.000Z'
  },
  {
    id: '13',
    ip: '192.168.1.13',
    port: 8092,
    country: 'Brazil',
    countryCode: 'BR',
    isp: 'Vivo',
    latency: 178,
    status: 'checking',
    createdAt: '2024-01-15T10:42:00.000Z'
  },
  {
    id: '14',
    ip: '192.168.1.14',
    port: 8093,
    country: 'India',
    countryCode: 'IN',
    isp: 'Jio',
    latency: 89,
    status: 'online',
    createdAt: '2024-01-15T10:43:00.000Z'
  },
  {
    id: '15',
    ip: '192.168.1.15',
    port: 8094,
    country: 'Italy',
    countryCode: 'IT',
    isp: 'TIM',
    latency: 76,
    status: 'online',
    createdAt: '2024-01-15T10:44:00.000Z'
  }
];

// VPN Server configurations for account generation
const vpnServers = {
  US: [
    { host: 'us1.vpn.com', port: 443, location: 'New York' },
    { host: 'us2.vpn.com', port: 443, location: 'Los Angeles' },
    { host: 'us3.vpn.com', port: 443, location: 'Chicago' }
  ],
  SG: [
    { host: 'sg1.vpn.com', port: 443, location: 'Singapore' },
    { host: 'sg2.vpn.com', port: 443, location: 'Singapore' }
  ],
  JP: [
    { host: 'jp1.vpn.com', port: 443, location: 'Tokyo' },
    { host: 'jp2.vpn.com', port: 443, location: 'Osaka' }
  ],
  DE: [
    { host: 'de1.vpn.com', port: 443, location: 'Frankfurt' },
    { host: 'de2.vpn.com', port: 443, location: 'Berlin' }
  ],
  GB: [
    { host: 'gb1.vpn.com', port: 443, location: 'London' },
    { host: 'gb2.vpn.com', port: 443, location: 'Manchester' }
  ]
};

// Configuration templates
const configTemplates = {
  trojan: (server, username, password) => {
    return `trojan://${password}@${server.host}:${server.port}?allowInsecure=1#Trojan-${server.location}`;
  },
  vless: (server, uuid) => {
    return `vless://${uuid}@${server.host}:${server.port}?encryption=none&security=tls#VLESS-${server.location}`;
  },
  shadowsocks: (server, method, password) => {
    return `ss://${method}:${password}@${server.host}:${server.port}#Shadowsocks-${server.location}`;
  }
};

// Function to generate random UUID
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

// Function to generate random password
function generatePassword(length = 12) {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
}

// Function to generate VPN account
function generateVpnAccount(type, country) {
  const servers = vpnServers[country] || vpnServers.US;
  const server = servers[Math.floor(Math.random() * servers.length)];
  
  const account = {
    id: generateUUID(),
    type: type,
    country: country,
    server: server.host,
    port: server.port,
    location: server.location,
    username: generateUsername(),
    password: generatePassword(),
    uuid: generateUUID(),
    method: 'chacha20-ietf-poly1305', // For Shadowsocks
    config: '',
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(), // 30 days
    isActive: true
  };

  // Generate configuration based on type
  switch (type) {
    case 'trojan':
      account.config = configTemplates.trojan(server, account.username, account.password);
      break;
    case 'vless':
      account.config = configTemplates.vless(server, account.uuid);
      break;
    case 'shadowsocks':
      account.config = configTemplates.shadowsocks(server, account.method, account.password);
      break;
  }

  return account;
}

function generateUsername() {
  return 'user_' + Math.random().toString(36).substr(2, 9);
}

// Export for use in worker
if (typeof module !== 'undefined' && module.exports) {
  module.exports = {
    initialProxies,
    vpnServers,
    configTemplates,
    generateVpnAccount,
    generateUUID,
    generatePassword
  };
}