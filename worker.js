// Cloudflare Worker for VPN Proxy Management System
// This worker handles API endpoints and serves the frontend

// Data initialization - embedded for Cloudflare Workers compatibility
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

// Utility functions
function generateUUID() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c == 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

function generatePassword(length = 12) {
  const charset = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += charset.charAt(Math.floor(Math.random() * charset.length));
  }
  return password;
}

function generateUsername() {
  return 'user_' + Math.random().toString(36).substr(2, 9);
}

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

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Handle API routes
    if (url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, env, ctx);
    }
    
    // Serve static assets and frontend
    return handleStaticRequest(request, env, ctx);
  }
};

async function handleApiRequest(request, env, ctx) {
  const url = new URL(request.url);
  const method = request.method;
  
  try {
    // Initialize data if needed
    await initializeData(env);
    
    // Proxy management endpoints
    if (url.pathname === '/api/proxies' && method === 'GET') {
      return await getProxies(env);
    }
    
    if (url.pathname === '/api/proxies' && method === 'POST') {
      return await addProxy(request, env);
    }
    
    if (url.pathname === '/api/proxies/import' && method === 'POST') {
      return await importProxies(request, env);
    }
    
    // VPN account generation endpoints
    if (url.pathname === '/api/vpn/generate' && method === 'POST') {
      return await generateVpnAccountHandler(request, env);
    }
    
    if (url.pathname === '/api/vpn/config' && method === 'POST') {
      return await generateVpnConfig(request, env);
    }
    
    if (url.pathname === '/api/vpn/accounts' && method === 'GET') {
      return await getVpnAccounts(env);
    }
    
    if (url.pathname === '/api/vpn/accounts' && method === 'DELETE') {
      return await deleteVpnAccount(request, env);
    }
    
    // VPN servers info
    if (url.pathname === '/api/vpn/servers' && method === 'GET') {
      return await getVpnServers(env);
    }
    
    // Statistics endpoints
    if (url.pathname === '/api/stats' && method === 'GET') {
      return await getStats(env);
    }
    
    // Health check
    if (url.pathname === '/api/health' && method === 'GET') {
      return new Response(JSON.stringify({ status: 'healthy', timestamp: Date.now() }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({ error: 'Endpoint not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function handleStaticRequest(request, env, ctx) {
  const url = new URL(request.url);
  
  // For demo purposes, we'll return a simple HTML response
  // In production, you would serve static files from KV storage or R2
  
  if (url.pathname === '/' || url.pathname === '/index.html') {
    return new Response(getIndexHtml(), {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  if (url.pathname === '/dashboard') {
    return new Response(getDashboardHtml(), {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  return new Response('Not found', { status: 404 });
}

// Data initialization
async function initializeData(env) {
  try {
    // Check if proxies data exists
    const proxies = await env.VPN_PROXIES.get('proxies');
    if (!proxies) {
      await env.VPN_PROXIES.put('proxies', JSON.stringify(initialProxies));
    }
    
    // Check if accounts data exists
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    if (!accounts) {
      await env.VPN_ACCOUNTS.put('accounts', JSON.stringify([]));
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// API Functions
async function getProxies(env) {
  try {
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    return new Response(JSON.stringify(proxyList), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting proxies:', error);
    return new Response(JSON.stringify({ error: 'Failed to get proxies' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function addProxy(request, env) {
  try {
    const proxy = await request.json();
    
    // Get existing proxies
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    // Add new proxy
    proxy.id = generateUUID();
    proxy.createdAt = new Date().toISOString();
    proxyList.push(proxy);
    
    // Save back to KV
    await env.VPN_PROXIES.put('proxies', JSON.stringify(proxyList));
    
    return new Response(JSON.stringify({ success: true, proxy }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error adding proxy:', error);
    return new Response(JSON.stringify({ error: 'Failed to add proxy' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function importProxies(request, env) {
  try {
    const { url } = await request.json();
    
    // In a real implementation, you would fetch from the URL
    // For demo, we'll generate mock proxies
    const mockProxies = [
      {
        id: generateUUID(),
        ip: `192.168.1.${Math.floor(Math.random() * 200) + 10}`,
        port: Math.floor(Math.random() * 9000) + 1000,
        country: 'Imported',
        countryCode: 'XX',
        isp: 'Imported ISP',
        latency: Math.floor(Math.random() * 100) + 20,
        status: 'checking',
        createdAt: new Date().toISOString()
      }
    ];
    
    // Get existing proxies
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    // Add new proxies
    proxyList.push(...mockProxies);
    
    // Save back to KV
    await env.VPN_PROXIES.put('proxies', JSON.stringify(proxyList));
    
    return new Response(JSON.stringify({ 
      success: true, 
      imported: mockProxies.length,
      proxies: mockProxies 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error importing proxies:', error);
    return new Response(JSON.stringify({ error: 'Failed to import proxies' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function generateVpnAccountHandler(request, env) {
  try {
    const { type, country } = await request.json();
    
    // Generate VPN account based on type
    const account = generateVpnAccount(type, country);
    
    // Save account to KV
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    accountList.push(account);
    await env.VPN_ACCOUNTS.put('accounts', JSON.stringify(accountList));
    
    return new Response(JSON.stringify({ success: true, account }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error generating VPN account:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate VPN account' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function generateVpnConfig(request, env) {
  try {
    const { proxyId, type } = await request.json();
    
    // Get proxy details
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    const proxy = proxyList.find(p => p.id === proxyId);
    
    if (!proxy) {
      return new Response(JSON.stringify({ error: 'Proxy not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Generate configuration based on type
    let config = '';
    switch (type) {
      case 'trojan':
        config = `trojan://${proxy.ip}:${proxy.port}?allowInsecure=1#${proxy.country}-${proxy.isp}`;
        break;
      case 'vless':
        config = `vless://${proxy.ip}:${proxy.port}?encryption=none&security=tls#${proxy.country}-${proxy.isp}`;
        break;
      case 'shadowsocks':
        config = `ss://method:password@${proxy.ip}:${proxy.port}#${proxy.country}-${proxy.isp}`;
        break;
      default:
        config = `${type}://${proxy.ip}:${proxy.port}`;
    }
    
    return new Response(JSON.stringify({ 
      success: true, 
      config: config,
      proxy: proxy 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error generating VPN config:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate VPN config' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function getVpnAccounts(env) {
  try {
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    
    return new Response(JSON.stringify(accountList), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting VPN accounts:', error);
    return new Response(JSON.stringify({ error: 'Failed to get VPN accounts' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function deleteVpnAccount(request, env) {
  try {
    const { accountId } = await request.json();
    
    // Get existing accounts
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    
    // Remove account
    const filteredAccounts = accountList.filter(account => account.id !== accountId);
    
    // Save back to KV
    await env.VPN_ACCOUNTS.put('accounts', JSON.stringify(filteredAccounts));
    
    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting VPN account:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete VPN account' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function getVpnServers(env) {
  try {
    return new Response(JSON.stringify({ 
      success: true, 
      servers: vpnServers 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting VPN servers:', error);
    return new Response(JSON.stringify({ error: 'Failed to get VPN servers' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function getStats(env) {
  try {
    // Get statistics from KV
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    
    const stats = {
      totalProxies: proxyList.length,
      onlineProxies: proxyList.filter(p => p.status === 'online').length,
      offlineProxies: proxyList.filter(p => p.status === 'offline').length,
      checkingProxies: proxyList.filter(p => p.status === 'checking').length,
      averageLatency: proxyList.length > 0 ? 
        Math.round(proxyList.reduce((sum, p) => sum + p.latency, 0) / proxyList.length) : 0,
      todayTraffic: Math.random() * 5, // Mock data
      systemHealth: 92 + Math.random() * 8, // Mock data
      totalAccounts: accountList.length,
      activeAccounts: accountList.filter(a => a.isActive).length
    };
    
    return new Response(JSON.stringify(stats), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    return new Response(JSON.stringify({ error: 'Failed to get stats' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Helper functions
function generateServerAddress() {
  const servers = ['us1.vpn.com', 'sg1.vpn.com', 'jp1.vpn.com', 'de1.vpn.com'];
  return servers[Math.floor(Math.random() * servers.length)];
}

function generatePort() {
  return Math.floor(Math.random() * 9000) + 1000;
}

function generateConfigString(type) {
  switch (type) {
    case 'trojan':
      return 'trojan://password@server:port?allowInsecure=1#trojan';
    case 'vless':
      return 'vless://uuid@server:port?encryption=none&security=tls#vless';
    case 'shadowsocks':
      return 'ss://method:password@server:port#shadowsocks';
    default:
      return 'custom://server:port';
  }
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    
    // Handle API routes
    if (url.pathname.startsWith('/api/')) {
      return handleApiRequest(request, env, ctx);
    }
    
    // Serve static assets and frontend
    return handleStaticRequest(request, env, ctx);
  }
};

async function handleApiRequest(request, env, ctx) {
  const url = new URL(request.url);
  const method = request.method;
  
  try {
    // Initialize data if needed
    await initializeData(env);
    
    // Proxy management endpoints
    if (url.pathname === '/api/proxies' && method === 'GET') {
      return await getProxies(env);
    }
    
    if (url.pathname === '/api/proxies' && method === 'POST') {
      return await addProxy(request, env);
    }
    
    if (url.pathname === '/api/proxies/import' && method === 'POST') {
      return await importProxies(request, env);
    }
    
    // VPN account generation endpoints
    if (url.pathname === '/api/vpn/generate' && method === 'POST') {
      return await generateVpnAccountHandler(request, env);
    }
    
    if (url.pathname === '/api/vpn/config' && method === 'POST') {
      return await generateVpnConfig(request, env);
    }
    
    if (url.pathname === '/api/vpn/accounts' && method === 'GET') {
      return await getVpnAccounts(env);
    }
    
    if (url.pathname === '/api/vpn/accounts' && method === 'DELETE') {
      return await deleteVpnAccount(request, env);
    }
    
    // VPN servers info
    if (url.pathname === '/api/vpn/servers' && method === 'GET') {
      return await getVpnServers(env);
    }
    
    // Statistics endpoints
    if (url.pathname === '/api/stats' && method === 'GET') {
      return await getStats(env);
    }
    
    // Health check
    if (url.pathname === '/api/health' && method === 'GET') {
      return new Response(JSON.stringify({ status: 'healthy', timestamp: Date.now() }), {
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    return new Response(JSON.stringify({ error: 'Endpoint not found' }), {
      status: 404,
      headers: { 'Content-Type': 'application/json' }
    });
    
  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: 'Internal server error' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function handleStaticRequest(request, env, ctx) {
  const url = new URL(request.url);
  
  // For demo purposes, we'll return a simple HTML response
  // In production, you would serve static files from KV storage or R2
  
  if (url.pathname === '/' || url.pathname === '/index.html') {
    return new Response(getIndexHtml(), {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  if (url.pathname === '/dashboard') {
    return new Response(getDashboardHtml(), {
      headers: { 'Content-Type': 'text/html' }
    });
  }
  
  return new Response('Not found', { status: 404 });
}

// Data initialization
async function initializeData(env) {
  try {
    // Check if proxies data exists
    const proxies = await env.VPN_PROXIES.get('proxies');
    if (!proxies) {
      await env.VPN_PROXIES.put('proxies', JSON.stringify(initialProxies));
    }
    
    // Check if accounts data exists
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    if (!accounts) {
      await env.VPN_ACCOUNTS.put('accounts', JSON.stringify([]));
    }
  } catch (error) {
    console.error('Error initializing data:', error);
  }
}

// API Functions
async function getProxies(env) {
  try {
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    return new Response(JSON.stringify(proxyList), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting proxies:', error);
    return new Response(JSON.stringify({ error: 'Failed to get proxies' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function addProxy(request, env) {
  try {
    const proxy = await request.json();
    
    // Get existing proxies
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    // Add new proxy
    proxy.id = generateUUID();
    proxy.createdAt = new Date().toISOString();
    proxyList.push(proxy);
    
    // Save back to KV
    await env.VPN_PROXIES.put('proxies', JSON.stringify(proxyList));
    
    return new Response(JSON.stringify({ success: true, proxy }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error adding proxy:', error);
    return new Response(JSON.stringify({ error: 'Failed to add proxy' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function importProxies(request, env) {
  try {
    const { url } = await request.json();
    
    // In a real implementation, you would fetch from the URL
    // For demo, we'll generate mock proxies
    const mockProxies = [
      {
        id: generateUUID(),
        ip: `192.168.1.${Math.floor(Math.random() * 200) + 10}`,
        port: Math.floor(Math.random() * 9000) + 1000,
        country: 'Imported',
        countryCode: 'XX',
        isp: 'Imported ISP',
        latency: Math.floor(Math.random() * 100) + 20,
        status: 'checking',
        createdAt: new Date().toISOString()
      }
    ];
    
    // Get existing proxies
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    // Add new proxies
    proxyList.push(...mockProxies);
    
    // Save back to KV
    await env.VPN_PROXIES.put('proxies', JSON.stringify(proxyList));
    
    return new Response(JSON.stringify({ 
      success: true, 
      imported: mockProxies.length,
      proxies: mockProxies 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error importing proxies:', error);
    return new Response(JSON.stringify({ error: 'Failed to import proxies' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function generateVpnAccountHandler(request, env) {
  try {
    const { type, country } = await request.json();
    
    // Generate VPN account based on type
    const account = generateVpnAccount(type, country);
    
    // Save account to KV
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    accountList.push(account);
    await env.VPN_ACCOUNTS.put('accounts', JSON.stringify(accountList));
    
    return new Response(JSON.stringify({ success: true, account }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error generating VPN account:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate VPN account' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function generateVpnConfig(request, env) {
  try {
    const { proxyId, type } = await request.json();
    
    // Get proxy details
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    const proxy = proxyList.find(p => p.id === proxyId);
    
    if (!proxy) {
      return new Response(JSON.stringify({ error: 'Proxy not found' }), {
        status: 404,
        headers: { 'Content-Type': 'application/json' }
      });
    }
    
    // Generate configuration based on type
    let config = '';
    switch (type) {
      case 'trojan':
        config = `trojan://${proxy.ip}:${proxy.port}?allowInsecure=1#${proxy.country}-${proxy.isp}`;
        break;
      case 'vless':
        config = `vless://${proxy.ip}:${proxy.port}?encryption=none&security=tls#${proxy.country}-${proxy.isp}`;
        break;
      case 'shadowsocks':
        config = `ss://method:password@${proxy.ip}:${proxy.port}#${proxy.country}-${proxy.isp}`;
        break;
      default:
        config = `${type}://${proxy.ip}:${proxy.port}`;
    }
    
    return new Response(JSON.stringify({ 
      success: true, 
      config: config,
      proxy: proxy 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error generating VPN config:', error);
    return new Response(JSON.stringify({ error: 'Failed to generate VPN config' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function getVpnAccounts(env) {
  try {
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    
    return new Response(JSON.stringify(accountList), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting VPN accounts:', error);
    return new Response(JSON.stringify({ error: 'Failed to get VPN accounts' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function deleteVpnAccount(request, env) {
  try {
    const { accountId } = await request.json();
    
    // Get existing accounts
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    
    // Remove account
    const filteredAccounts = accountList.filter(account => account.id !== accountId);
    
    // Save back to KV
    await env.VPN_ACCOUNTS.put('accounts', JSON.stringify(filteredAccounts));
    
    return new Response(JSON.stringify({ success: true }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error deleting VPN account:', error);
    return new Response(JSON.stringify({ error: 'Failed to delete VPN account' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function getVpnServers(env) {
  try {
    return new Response(JSON.stringify({ 
      success: true, 
      servers: vpnServers 
    }), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting VPN servers:', error);
    return new Response(JSON.stringify({ error: 'Failed to get VPN servers' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

async function getStats(env) {
  try {
    // Get statistics from KV
    const proxies = await env.VPN_PROXIES.get('proxies');
    const proxyList = proxies ? JSON.parse(proxies) : [];
    
    const accounts = await env.VPN_ACCOUNTS.get('accounts');
    const accountList = accounts ? JSON.parse(accounts) : [];
    
    const stats = {
      totalProxies: proxyList.length,
      onlineProxies: proxyList.filter(p => p.status === 'online').length,
      offlineProxies: proxyList.filter(p => p.status === 'offline').length,
      checkingProxies: proxyList.filter(p => p.status === 'checking').length,
      averageLatency: proxyList.length > 0 ? 
        Math.round(proxyList.reduce((sum, p) => sum + p.latency, 0) / proxyList.length) : 0,
      todayTraffic: Math.random() * 5, // Mock data
      systemHealth: 92 + Math.random() * 8, // Mock data
      totalAccounts: accountList.length,
      activeAccounts: accountList.filter(a => a.isActive).length
    };
    
    return new Response(JSON.stringify(stats), {
      headers: { 'Content-Type': 'application/json' }
    });
  } catch (error) {
    console.error('Error getting stats:', error);
    return new Response(JSON.stringify({ error: 'Failed to get stats' }), {
      status: 500,
      headers: { 'Content-Type': 'application/json' }
    });
  }
}

// Helper functions
function generateServerAddress() {
  const servers = ['us1.vpn.com', 'sg1.vpn.com', 'jp1.vpn.com', 'de1.vpn.com'];
  return servers[Math.floor(Math.random() * servers.length)];
}

function generatePort() {
  return Math.floor(Math.random() * 9000) + 1000;
}

function generateUsername() {
  return 'user_' + Math.random().toString(36).substr(2, 9);
}

function generatePassword() {
  return Math.random().toString(36).substr(2, 12);
}

function generateConfigString(type) {
  switch (type) {
    case 'trojan':
      return 'trojan://password@server:port?allowInsecure=1#trojan';
    case 'vless':
      return 'vless://uuid@server:port?encryption=none&security=tls#vless';
    case 'shadowsocks':
      return 'ss://method:password@server:port#shadowsocks';
    default:
      return 'custom://server:port';
  }
}

// HTML Templates
function getIndexHtml() {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VPN Proxy Manager</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gray-50">
    <div id="app">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <div class="flex items-center">
                        <i class="fas fa-globe text-blue-600 text-2xl mr-2"></i>
                        <h1 class="text-xl font-semibold text-gray-900">VPN Proxy Manager</h1>
                    </div>
                    <div class="relative">
                        <button id="userMenuBtn" class="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <div class="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                                <i class="fas fa-user text-gray-600"></i>
                            </div>
                        </button>
                        <div id="userMenu" class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
                            <div class="py-1">
                                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                    <i class="fas fa-cog mr-2"></i>Settings
                                </a>
                                <a href="/dashboard" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                    <i class="fas fa-chart-bar mr-2"></i>Dashboard
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <!-- Filters -->
            <div class="mb-8 bg-white p-6 rounded-lg shadow-sm">
                <div class="flex flex-col sm:flex-row gap-4">
                    <div class="flex-1">
                        <div class="relative">
                            <i class="fas fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400"></i>
                            <input type="text" id="searchInput" placeholder="Search proxies..." class="pl-10 w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        </div>
                    </div>
                    <select id="countryFilter" class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="all">All Countries</option>
                    </select>
                    <select id="statusFilter" class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="all">All Status</option>
                        <option value="online">Online</option>
                        <option value="offline">Offline</option>
                        <option value="checking">Checking</option>
                    </select>
                    <button id="importBtn" class="px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 flex items-center gap-2">
                        <i class="fas fa-download"></i>
                        Import
                    </button>
                </div>
            </div>

            <!-- VPN Account Generation -->
            <div class="mb-8 bg-white p-6 rounded-lg shadow-sm">
                <h2 class="text-lg font-semibold mb-4">Generate VPN Account</h2>
                <div class="flex flex-col sm:flex-row gap-4">
                    <select id="vpnType" class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="trojan">Trojan</option>
                        <option value="vless">VLESS</option>
                        <option value="shadowsocks">Shadowsocks</option>
                    </select>
                    <select id="vpnCountry" class="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                        <option value="US">United States</option>
                        <option value="SG">Singapore</option>
                        <option value="JP">Japan</option>
                        <option value="DE">Germany</option>
                        <option value="GB">United Kingdom</option>
                    </select>
                    <button id="generateVpnBtn" class="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 flex items-center gap-2">
                        <i class="fas fa-plus"></i>
                        Generate Account
                    </button>
                </div>
            </div>

            <!-- Proxy Grid -->
            <div id="proxyGrid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                <!-- Proxies will be loaded here -->
            </div>

            <!-- Pagination -->
            <div id="pagination" class="mt-8 flex justify-center">
                <!-- Pagination will be loaded here -->
            </div>
        </main>

        <!-- Import Modal -->
        <div id="importModal" class="hidden fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
            <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <h3 class="text-lg leading-6 font-medium text-gray-900">Import Proxies</h3>
                    <div class="mt-2 px-7 py-3">
                        <input type="text" id="importUrl" placeholder="https://example.com/proxies.txt" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                    </div>
                    <div class="items-center px-4 py-3">
                        <button id="confirmImportBtn" class="px-4 py-2 bg-blue-600 text-white text-base font-medium rounded-md w-full shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
                            Import Proxies
                        </button>
                        <button id="cancelImportBtn" class="mt-3 px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">
                            Cancel
                        </button>
                    </div>
                </div>
            </div>
        </div>

        <!-- Config Modal -->
        <div id="configModal" class="hidden fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full">
            <div class="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
                <div class="mt-3">
                    <h3 class="text-lg leading-6 font-medium text-gray-900">Generate Configuration</h3>
                    <div class="mt-2">
                        <div class="flex border-b">
                            <button class="config-tab px-4 py-2 text-sm font-medium text-blue-600 border-b-2 border-blue-600" data-tab="trojan">Trojan</button>
                            <button class="config-tab px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700" data-tab="vless">VLESS</button>
                            <button class="config-tab px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700" data-tab="shadowsocks">Shadowsocks</button>
                        </div>
                        <div id="configContent" class="mt-4 p-4 bg-gray-50 rounded-lg">
                            <p class="text-sm font-mono break-all">Select a tab to generate configuration</p>
                        </div>
                        <button id="copyConfigBtn" class="mt-4 w-full px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700">
                            <i class="fas fa-copy mr-2"></i>Copy to Clipboard
                        </button>
                    </div>
                    <div class="items-center px-4 py-3">
                        <button id="closeConfigBtn" class="px-4 py-2 bg-gray-300 text-gray-800 text-base font-medium rounded-md w-full shadow-sm hover:bg-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-500">
                            Close
                        </button>
                    </div>
                </div>
            </div>
        </div>
    </div>

    <script>
        // Global variables
        let proxies = [];
        let filteredProxies = [];
        let currentPage = 1;
        let proxiesPerPage = 12;
        let selectedProxy = null;
        let currentConfigType = 'trojan';

        // Country flags
        const countryFlags = {
            'US': '🇺🇸', 'SG': '🇸🇬', 'JP': '🇯🇵', 'DE': '🇩🇪', 'GB': '🇬🇧', 'FR': '🇫🇷',
            'CA': '🇨🇦', 'AU': '🇦🇺', 'NL': '🇳🇱', 'KR': '🇰🇷', 'SE': '🇸🇪', 'CH': '🇨🇭',
            'BR': '🇧🇷', 'IN': '🇮🇳', 'IT': '🇮🇹', 'XX': '🌍'
        };

        // Initialize app
        document.addEventListener('DOMContentLoaded', function() {
            loadProxies();
            setupEventListeners();
        });

        function setupEventListeners() {
            // User menu
            document.getElementById('userMenuBtn').addEventListener('click', function() {
                document.getElementById('userMenu').classList.toggle('hidden');
            });

            // Search and filters
            document.getElementById('searchInput').addEventListener('input', filterProxies);
            document.getElementById('countryFilter').addEventListener('change', filterProxies);
            document.getElementById('statusFilter').addEventListener('change', filterProxies);

            // Import modal
            document.getElementById('importBtn').addEventListener('click', function() {
                document.getElementById('importModal').classList.remove('hidden');
            });
            document.getElementById('cancelImportBtn').addEventListener('click', function() {
                document.getElementById('importModal').classList.add('hidden');
            });
            document.getElementById('confirmImportBtn').addEventListener('click', importProxies);

            // VPN generation
            document.getElementById('generateVpnBtn').addEventListener('click', generateVpnAccount);

            // Config modal
            document.getElementById('closeConfigBtn').addEventListener('click', function() {
                document.getElementById('configModal').classList.add('hidden');
            });
            document.getElementById('copyConfigBtn').addEventListener('click', copyConfig);

            // Config tabs
            document.querySelectorAll('.config-tab').forEach(tab => {
                tab.addEventListener('click', function() {
                    currentConfigType = this.dataset.tab;
                    updateConfigTabs();
                    generateConfig();
                });
            });

            // Close modals when clicking outside
            window.addEventListener('click', function(event) {
                if (event.target.classList.contains('bg-gray-600')) {
                    document.getElementById('importModal').classList.add('hidden');
                    document.getElementById('configModal').classList.add('hidden');
                }
            });
        }

        async function loadProxies() {
            try {
                const response = await fetch('/api/proxies');
                proxies = await response.json();
                filterProxies();
                updateCountryFilter();
            } catch (error) {
                console.error('Error loading proxies:', error);
            }
        }

        function filterProxies() {
            const searchTerm = document.getElementById('searchInput').value.toLowerCase();
            const selectedCountry = document.getElementById('countryFilter').value;
            const selectedStatus = document.getElementById('statusFilter').value;

            filteredProxies = proxies.filter(proxy => {
                const matchesSearch = proxy.ip.toLowerCase().includes(searchTerm) ||
                                    proxy.isp.toLowerCase().includes(searchTerm) ||
                                    proxy.country.toLowerCase().includes(searchTerm);
                const matchesCountry = selectedCountry === 'all' || proxy.countryCode === selectedCountry;
                const matchesStatus = selectedStatus === 'all' || proxy.status === selectedStatus;

                return matchesSearch && matchesCountry && matchesStatus;
            });

            currentPage = 1;
            renderProxies();
            renderPagination();
        }

        function renderProxies() {
            const startIndex = (currentPage - 1) * proxiesPerPage;
            const endIndex = startIndex + proxiesPerPage;
            const currentProxies = filteredProxies.slice(startIndex, endIndex);

            const proxyGrid = document.getElementById('proxyGrid');
            proxyGrid.innerHTML = '';

            currentProxies.forEach(proxy => {
                const proxyCard = createProxyCard(proxy);
                proxyGrid.appendChild(proxyCard);
            });
        }

        function createProxyCard(proxy) {
            const card = document.createElement('div');
            card.className = 'bg-white rounded-lg shadow-sm hover:shadow-lg transition-shadow';
            
            const statusColor = proxy.status === 'online' ? 'bg-green-500' : 
                               proxy.status === 'offline' ? 'bg-red-500' : 'bg-yellow-500';
            
            const statusBadge = proxy.status === 'online' ? 'bg-green-100 text-green-800' :
                               proxy.status === 'offline' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800';

            card.innerHTML = \`
                <div class="p-6">
                    <div class="flex items-center justify-between mb-4">
                        <div class="flex items-center gap-2">
                            <span class="text-2xl">\${countryFlags[proxy.countryCode] || '🌍'}</span>
                            <div>
                                <h3 class="text-sm font-semibold">\${proxy.country}</h3>
                                <p class="text-xs text-gray-500">\${proxy.isp}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-2">
                            <div class="w-2 h-2 rounded-full \${statusColor}"></div>
                            <span class="px-2 py-1 text-xs rounded-full \${statusBadge}">\${proxy.status}</span>
                        </div>
                    </div>
                    
                    <div class="space-y-2 mb-4">
                        <div class="text-sm font-mono">\${proxy.ip}</div>
                        <div class="text-sm text-gray-600">Port: \${proxy.port}</div>
                        <div class="text-sm text-gray-600">
                            <i class="fas fa-clock mr-1"></i>
                            Latency: \${proxy.latency}ms
                        </div>
                    </div>
                    
                    <button class="w-full px-4 py-2 \${proxy.status === 'online' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-300 cursor-not-allowed'} text-white rounded-md transition-colors"
                            \${proxy.status !== 'online' ? 'disabled' : ''}
                            onclick="openConfigModal('\${proxy.id}')">
                        Generate Config
                    </button>
                </div>
            \`;

            return card;
        }

        function renderPagination() {
            const totalPages = Math.ceil(filteredProxies.length / proxiesPerPage);
            const pagination = document.getElementById('pagination');
            
            if (totalPages <= 1) {
                pagination.innerHTML = '';
                return;
            }

            let paginationHTML = '<div class="flex gap-2">';
            
            // Previous button
            paginationHTML += \`
                <button class="px-3 py-1 border rounded-md \${currentPage === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}"
                        \${currentPage === 1 ? 'disabled' : ''}
                        onclick="changePage(\${currentPage - 1})">
                    Previous
                </button>
            \`;

            // Page numbers
            for (let i = 1; i <= totalPages; i++) {
                paginationHTML += \`
                    <button class="px-3 py-1 border rounded-md \${i === currentPage ? 'bg-blue-600 text-white' : 'hover:bg-gray-50'}"
                            onclick="changePage(\${i})">
                        \${i}
                    </button>
                \`;
            }

            // Next button
            paginationHTML += \`
                <button class="px-3 py-1 border rounded-md \${currentPage === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-50'}"
                        \${currentPage === totalPages ? 'disabled' : ''}
                        onclick="changePage(\${currentPage + 1})">
                    Next
                </button>
            \`;

            paginationHTML += '</div>';
            pagination.innerHTML = paginationHTML;
        }

        function changePage(page) {
            currentPage = page;
            renderProxies();
            renderPagination();
        }

        function updateCountryFilter() {
            const countries = [...new Set(proxies.map(p => p.countryCode))];
            const countryFilter = document.getElementById('countryFilter');
            
            // Keep the "All Countries" option
            countryFilter.innerHTML = '<option value="all">All Countries</option>';
            
            countries.forEach(country => {
                const option = document.createElement('option');
                option.value = country;
                option.textContent = \`\${countryFlags[country] || '🌍'} \${country}\`;
                countryFilter.appendChild(option);
            });
        }

        function openConfigModal(proxyId) {
            selectedProxy = proxies.find(p => p.id === proxyId);
            if (selectedProxy) {
                document.getElementById('configModal').classList.remove('hidden');
                generateConfig();
            }
        }

        function updateConfigTabs() {
            document.querySelectorAll('.config-tab').forEach(tab => {
                if (tab.dataset.tab === currentConfigType) {
                    tab.className = 'config-tab px-4 py-2 text-sm font-medium text-blue-600 border-b-2 border-blue-600';
                } else {
                    tab.className = 'config-tab px-4 py-2 text-sm font-medium text-gray-500 hover:text-gray-700';
                }
            });
        }

        async function generateConfig() {
            if (!selectedProxy) return;

            try {
                const response = await fetch('/api/vpn/config', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        proxyId: selectedProxy.id,
                        type: currentConfigType
                    })
                });

                const data = await response.json();
                if (data.success) {
                    document.getElementById('configContent').innerHTML = \`
                        <p class="text-sm font-mono break-all">\${data.config}</p>
                    \`;
                }
            } catch (error) {
                console.error('Error generating config:', error);
            }
        }

        function copyConfig() {
            const configText = document.querySelector('#configContent p').textContent;
            navigator.clipboard.writeText(configText).then(() => {
                alert('Configuration copied to clipboard!');
            }).catch(() => {
                alert('Failed to copy configuration');
            });
        }

        async function importProxies() {
            const url = document.getElementById('importUrl').value;
            if (!url) {
                alert('Please enter a URL');
                return;
            }

            try {
                const response = await fetch('/api/proxies/import', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ url })
                });

                const data = await response.json();
                if (data.success) {
                    alert(\`\${data.imported} proxies imported successfully\`);
                    document.getElementById('importModal').classList.add('hidden');
                    document.getElementById('importUrl').value = '';
                    loadProxies();
                }
            } catch (error) {
                console.error('Error importing proxies:', error);
                alert('Failed to import proxies');
            }
        }

        async function generateVpnAccount() {
            const type = document.getElementById('vpnType').value;
            const country = document.getElementById('vpnCountry').value;

            try {
                const response = await fetch('/api/vpn/generate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({ type, country })
                });

                const data = await response.json();
                if (data.success) {
                    const account = data.account;
                    alert(\`VPN Account Generated!\\n\\nType: \${account.type}\\nServer: \${account.server}\\nPort: \${account.port}\\nUsername: \${account.username}\\nPassword: \${account.password}\\n\\nConfiguration:\\n\${account.config}\`);
                }
            } catch (error) {
                console.error('Error generating VPN account:', error);
                alert('Failed to generate VPN account');
            }
        }
    </script>
</body>
</html>
  `;
}

function getDashboardHtml() {
  return `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VPN Proxy Dashboard</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css" rel="stylesheet">
</head>
<body class="bg-gray-50">
    <div id="app">
        <!-- Header -->
        <header class="bg-white shadow-sm border-b">
            <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div class="flex justify-between items-center h-16">
                    <div class="flex items-center">
                        <i class="fas fa-globe text-blue-600 text-2xl mr-2"></i>
                        <h1 class="text-xl font-semibold text-gray-900">VPN Proxy Dashboard</h1>
                    </div>
                    <div class="relative">
                        <button id="userMenuBtn" class="flex items-center text-sm rounded-full focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            <div class="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                                <i class="fas fa-user text-gray-600"></i>
                            </div>
                        </button>
                        <div id="userMenu" class="hidden origin-top-right absolute right-0 mt-2 w-48 rounded-md shadow-lg bg-white ring-1 ring-black ring-opacity-5">
                            <div class="py-1">
                                <a href="/" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                    <i class="fas fa-globe mr-2"></i>Proxy List
                                </a>
                                <a href="#" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                    <i class="fas fa-cog mr-2"></i>Settings
                                </a>
                                <a href="/dashboard" class="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100">
                                    <i class="fas fa-chart-bar mr-2"></i>Dashboard
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>

        <!-- Main Content -->
        <main class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <!-- Key Statistics -->
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <div class="bg-white rounded-lg shadow-sm p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-gray-500">Total Proxies</h3>
                        <i class="fas fa-users text-gray-400"></i>
                    </div>
                    <div class="text-2xl font-bold" id="totalProxies">0</div>
                    <p class="text-xs text-gray-500">
                        <span id="onlineProxies">0</span> online, <span id="offlineProxies">0</span> offline
                    </p>
                </div>

                <div class="bg-white rounded-lg shadow-sm p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-gray-500">Online Proxies</h3>
                        <i class="fas fa-wifi text-green-600"></i>
                    </div>
                    <div class="text-2xl font-bold text-green-600" id="onlineProxiesCount">0</div>
                    <p class="text-xs text-gray-500">
                        <span id="uptimePercentage">0</span>% uptime
                    </p>
                </div>

                <div class="bg-white rounded-lg shadow-sm p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-gray-500">Average Latency</h3>
                        <i class="fas fa-clock text-gray-400"></i>
                    </div>
                    <div class="text-2xl font-bold" id="averageLatency">0ms</div>
                    <p class="text-xs text-gray-500">Across all active proxies</p>
                </div>

                <div class="bg-white rounded-lg shadow-sm p-6">
                    <div class="flex items-center justify-between mb-2">
                        <h3 class="text-sm font-medium text-gray-500">Today's Traffic</h3>
                        <i class="fas fa-chart-line text-gray-400"></i>
                    </div>
                    <div class="text-2xl font-bold" id="todayTraffic">0GB</div>
                    <p class="text-xs text-gray-500">+12% from yesterday</p>
                </div>
            </div>

            <!-- Charts and Analytics -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                <!-- Country Distribution -->
                <div class="bg-white rounded-lg shadow-sm p-6">
                    <h3 class="text-lg font-semibold mb-4">Country Distribution</h3>
                    <div id="countryDistribution" class="space-y-4">
                        <!-- Country distribution will be loaded here -->
                    </div>
                </div>

                <!-- System Health -->
                <div class="bg-white rounded-lg shadow-sm p-6">
                    <h3 class="text-lg font-semibold mb-4">System Health</h3>
                    <div class="space-y-6">
                        <div class="text-center">
                            <div class="text-4xl font-bold text-green-600" id="systemHealth">0%</div>
                            <p class="text-sm text-gray-600 mt-2">Overall System Health</p>
                        </div>
                        
                        <div class="space-y-4">
                            <div class="flex items-center justify-between">
                                <span class="text-sm">Proxy Health</span>
                                <span class="px-2 py-1 text-xs rounded-full bg-green-100 text-green-800" id="proxyHealth">Excellent</span>
                            </div>
                            
                            <div class="space-y-2">
                                <div class="flex items-center justify-between text-sm">
                                    <span>Online</span>
                                    <span id="healthOnline">0</span>
                                </div>
                                <div class="flex items-center justify-between text-sm">
                                    <span>Offline</span>
                                    <span id="healthOffline">0</span>
                                </div>
                                <div class="flex items-center justify-between text-sm">
                                    <span>Checking</span>
                                    <span id="healthChecking">0</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <!-- Top Proxies and Activity -->
            <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <!-- Top Performing Proxies -->
                <div class="bg-white rounded-lg shadow-sm p-6">
                    <h3 class="text-lg font-semibold mb-4">Top Performing Proxies</h3>
                    <div id="topProxies" class="space-y-4">
                        <!-- Top proxies will be loaded here -->
                    </div>
                </div>

                <!-- Recent Activity -->
                <div class="bg-white rounded-lg shadow-sm p-6">
                    <h3 class="text-lg font-semibold mb-4">Recent Activity</h3>
                    <div id="activityLog" class="space-y-4">
                        <!-- Activity log will be loaded here -->
                    </div>
                </div>
            </div>
        </main>
    </div>

    <script>
        // Global variables
        let stats = {};

        // Country flags
        const countryFlags = {
            'US': '🇺🇸', 'SG': '🇸🇬', 'JP': '🇯🇵', 'DE': '🇩🇪', 'GB': '🇬🇧', 'FR': '🇫🇷',
            'CA': '🇨🇦', 'AU': '🇦🇺', 'NL': '🇳🇱', 'KR': '🇰🇷', 'SE': '🇸🇪', 'CH': '🇨🇭',
            'BR': '🇧🇷', 'IN': '🇮🇳', 'IT': '🇮🇹', 'XX': '🌍'
        };

        // Initialize app
        document.addEventListener('DOMContentLoaded', function() {
            setupEventListeners();
            loadStats();
            loadProxiesForDashboard();
        });

        function setupEventListeners() {
            // User menu
            document.getElementById('userMenuBtn').addEventListener('click', function() {
                document.getElementById('userMenu').classList.toggle('hidden');
            });

            // Close menu when clicking outside
            document.addEventListener('click', function(event) {
                if (!event.target.closest('#userMenuBtn') && !event.target.closest('#userMenu')) {
                    document.getElementById('userMenu').classList.add('hidden');
                }
            });
        }

        async function loadStats() {
            try {
                const response = await fetch('/api/stats');
                stats = await response.json();
                updateStatsDisplay();
            } catch (error) {
                console.error('Error loading stats:', error);
            }
        }

        function updateStatsDisplay() {
            document.getElementById('totalProxies').textContent = stats.totalProxies || 0;
            document.getElementById('onlineProxies').textContent = stats.onlineProxies || 0;
            document.getElementById('offlineProxies').textContent = stats.offlineProxies || 0;
            document.getElementById('onlineProxiesCount').textContent = stats.onlineProxies || 0;
            document.getElementById('averageLatency').textContent = (stats.averageLatency || 0) + 'ms';
            document.getElementById('todayTraffic').textContent = (stats.todayTraffic || 0).toFixed(1) + 'GB';
            document.getElementById('systemHealth').textContent = Math.round(stats.systemHealth || 0) + '%';
            
            const uptime = stats.totalProxies > 0 ? 
                ((stats.onlineProxies / stats.totalProxies) * 100).toFixed(1) : 0;
            document.getElementById('uptimePercentage').textContent = uptime;
            
            // Update health status
            const healthElement = document.getElementById('proxyHealth');
            const healthValue = stats.systemHealth || 0;
            if (healthValue >= 90) {
                healthElement.textContent = 'Excellent';
                healthElement.className = 'px-2 py-1 text-xs rounded-full bg-green-100 text-green-800';
            } else if (healthValue >= 70) {
                healthElement.textContent = 'Good';
                healthElement.className = 'px-2 py-1 text-xs rounded-full bg-yellow-100 text-yellow-800';
            } else {
                healthElement.textContent = 'Poor';
                healthElement.className = 'px-2 py-1 text-xs rounded-full bg-red-100 text-red-800';
            }
            
            // Update health breakdown
            document.getElementById('healthOnline').textContent = stats.onlineProxies || 0;
            document.getElementById('healthOffline').textContent = stats.offlineProxies || 0;
            document.getElementById('healthChecking').textContent = stats.checkingProxies || 0;
        }

        async function loadProxiesForDashboard() {
            try {
                const response = await fetch('/api/proxies');
                const proxies = await response.json();
                updateCountryDistribution(proxies);
                updateTopProxies(proxies);
                updateActivityLog();
            } catch (error) {
                console.error('Error loading proxies for dashboard:', error);
            }
        }

        function updateCountryDistribution(proxies) {
            const countryCount = {};
            proxies.forEach(proxy => {
                countryCount[proxy.countryCode] = (countryCount[proxy.countryCode] || 0) + 1;
            });

            const totalProxies = proxies.length;
            const countryDistribution = document.getElementById('countryDistribution');
            countryDistribution.innerHTML = '';

            Object.entries(countryCount).forEach(([countryCode, count]) => {
                const percentage = ((count / totalProxies) * 100).toFixed(1);
                const countryDiv = document.createElement('div');
                countryDiv.className = 'space-y-2';
                countryDiv.innerHTML = \`
                    <div class="flex items-center justify-between">
                        <div class="flex items-center gap-2">
                            <span class="text-lg">\${countryFlags[countryCode] || '🌍'}</span>
                            <span class="text-sm font-medium">\${countryCode}</span>
                        </div>
                        <span class="text-sm text-gray-600">\${percentage}%</span>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-2">
                        <div class="bg-blue-600 h-2 rounded-full" style="width: \${percentage}%"></div>
                    </div>
                \`;
                countryDistribution.appendChild(countryDiv);
            });
        }

        function updateTopProxies(proxies) {
            // Sort by latency (lower is better)
            const topProxies = proxies
                .filter(p => p.status === 'online')
                .sort((a, b) => a.latency - b.latency)
                .slice(0, 5);

            const topProxiesContainer = document.getElementById('topProxies');
            topProxiesContainer.innerHTML = '';

            topProxies.forEach((proxy, index) => {
                const proxyDiv = document.createElement('div');
                proxyDiv.className = 'flex items-center justify-between p-3 bg-gray-50 rounded-lg';
                proxyDiv.innerHTML = \`
                    <div class="flex items-center gap-3">
                        <div class="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-full text-blue-600 font-semibold text-sm">
                            \${index + 1}
                        </div>
                        <div>
                            <div class="flex items-center gap-2">
                                <span class="text-sm font-medium">\${proxy.ip}</span>
                                <span class="text-lg">\${countryFlags[proxy.countryCode] || '🌍'}</span>
                            </div>
                            <div class="text-xs text-gray-600">\${proxy.country}</div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="text-sm font-medium">\${proxy.latency}ms</div>
                        <div class="text-xs text-gray-600">99.9% uptime</div>
                    </div>
                \`;
                topProxiesContainer.appendChild(proxyDiv);
            });
        }

        function updateActivityLog() {
            // Mock activity data
            const activities = [
                { action: 'Proxy Added', proxy: '192.168.1.100', timestamp: '2024-01-15 10:45:00', status: 'success' },
                { action: 'Health Check', proxy: '192.168.1.50', timestamp: '2024-01-15 10:42:00', status: 'success' },
                { action: 'Proxy Removed', proxy: '192.168.1.75', timestamp: '2024-01-15 10:40:00', status: 'warning' },
                { action: 'Config Generated', proxy: '192.168.1.25', timestamp: '2024-01-15 10:38:00', status: 'success' },
                { action: 'Connection Failed', proxy: '192.168.1.90', timestamp: '2024-01-15 10:35:00', status: 'error' }
            ];

            const activityLogContainer = document.getElementById('activityLog');
            activityLogContainer.innerHTML = '';

            activities.forEach(activity => {
                const activityDiv = document.createElement('div');
                activityDiv.className = 'flex items-start gap-3 p-3 bg-gray-50 rounded-lg';
                
                let statusIcon = '';
                if (activity.status === 'success') {
                    statusIcon = '<i class="fas fa-check-circle text-green-500"></i>';
                } else if (activity.status === 'warning') {
                    statusIcon = '<i class="fas fa-exclamation-triangle text-yellow-500"></i>';
                } else {
                    statusIcon = '<i class="fas fa-times-circle text-red-500"></i>';
                }

                activityDiv.innerHTML = \`
                    \${statusIcon}
                    <div class="flex-1">
                        <div class="flex items-center justify-between">
                            <span class="text-sm font-medium">\${activity.action}</span>
                            <span class="text-xs text-gray-500">\${activity.timestamp}</span>
                        </div>
                        <div class="text-xs text-gray-600 mt-1">Proxy: \${activity.proxy}</div>
                    </div>
                \`;
                activityLogContainer.appendChild(activityDiv);
            });
        }
    </script>
</body>
</html>
  `;
}