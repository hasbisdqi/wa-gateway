import { useState, useEffect } from 'react';
import { Smartphone, LogOut, Trash2, Plus, QrCode, RefreshCw, Server, Shield, Webhook, Link2 } from 'lucide-react';

const API_KEY = 'secret-key-123';
const API_URL = '/api';

function App() {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [qrCode, setQrCode] = useState<{ id: string; qr: string } | null>(null);
  const [newDeviceName, setNewDeviceName] = useState('');
  const [webhooks, setWebhooks] = useState<any[]>([]);
  const [newWebhookUrl, setNewWebhookUrl] = useState('');
  const [newWebhookSecret, setNewWebhookSecret] = useState('');

  const fetchDevices = async () => {
    try {
      const res = await fetch(`${API_URL}/devices`, {
        headers: { 'Authorization': `Bearer ${API_KEY}` }
      });
      const data = await res.json();
      if (data.success) {
        setDevices(data.data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchWebhooks = async () => {
    try {
      const res = await fetch(`${API_URL}/webhooks`, {
        headers: { 'Authorization': `Bearer ${API_KEY}` }
      });
      const data = await res.json();
      if (data.success) {
        setWebhooks(data.data);
      }
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchDevices();
    fetchWebhooks();
    const interval = setInterval(fetchDevices, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleAddDevice = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDeviceName) return;
    try {
      const res = await fetch(`${API_URL}/devices`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name: newDeviceName })
      });
      const data = await res.json();
      if (data.id) {
        setNewDeviceName('');
        fetchDevices();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const fetchQrCode = async (id: string) => {
    try {
      const res = await fetch(`${API_URL}/devices/${id}/qr`, {
        headers: { 'Authorization': `Bearer ${API_KEY}` }
      });
      const data = await res.json();
      if (data.qr) {
        setQrCode({ id, qr: data.qr });
      } else {
        alert('QR code not ready or device already connected');
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleLogout = async (id: string) => {
    await fetch(`${API_URL}/devices/${id}/logout`, {
      method: 'POST',
      headers: { 'Authorization': `Bearer ${API_KEY}` }
    });
    fetchDevices();
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this device?')) return;
    await fetch(`${API_URL}/devices/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${API_KEY}` }
    });
    fetchDevices();
  };

  const handleAddWebhook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWebhookUrl) return;
    try {
      await fetch(`${API_URL}/webhooks`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${API_KEY}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ url: newWebhookUrl, secret: newWebhookSecret })
      });
      setNewWebhookUrl('');
      setNewWebhookSecret('');
      fetchWebhooks();
    } catch (e) {
      console.error(e);
    }
  };

  const handleDeleteWebhook = async (id: string) => {
    await fetch(`${API_URL}/webhooks/${id}`, {
      method: 'DELETE',
      headers: { 'Authorization': `Bearer ${API_KEY}` }
    });
    fetchWebhooks();
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 font-sans selection:bg-indigo-500/30">
      <div className="fixed inset-0 z-0 opacity-20 pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 50% 0%, #4f46e5 0%, transparent 70%)' }}></div>
      
      <div className="relative z-10 max-w-6xl mx-auto p-8">
        <header className="flex justify-between items-center mb-12">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-3xl font-bold tracking-tight">WA Gateway</h1>
          </div>
          <div className="flex items-center space-x-2 text-sm text-slate-400 glass px-4 py-2 rounded-full">
            <Shield className="w-4 h-4 text-emerald-400" />
            <span>API Key Secured</span>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold flex items-center gap-2">
                <Server className="w-5 h-5 text-indigo-400" />
                Active Devices
              </h2>
              <button onClick={fetchDevices} className="p-2 rounded-lg hover:bg-slate-800 transition-colors text-slate-400 hover:text-white">
                <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {devices.map(device => (
                <div key={device.id} className="glass rounded-2xl p-6 relative group overflow-hidden transition-all hover:border-slate-600">
                  <div className={`absolute top-0 right-0 w-24 h-24 blur-3xl opacity-20 pointer-events-none rounded-full ${device.status === 'connected' ? 'bg-emerald-500' : device.status === 'connecting' ? 'bg-amber-500' : 'bg-red-500'}`}></div>
                  
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <h3 className="font-semibold text-lg">{device.name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="relative flex h-2.5 w-2.5">
                          {device.status === 'connecting' && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>}
                          <span className={`relative inline-flex rounded-full h-2.5 w-2.5 ${device.status === 'connected' ? 'bg-emerald-500' : device.status === 'connecting' ? 'bg-amber-500' : 'bg-red-500'}`}></span>
                        </span>
                        <span className="text-sm text-slate-400 capitalize">{device.status}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2 mt-6">
                    {device.status !== 'connected' && (
                      <button 
                        onClick={() => fetchQrCode(device.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-indigo-500/10 text-indigo-400 hover:bg-indigo-500/20 rounded-lg transition-colors border border-indigo-500/20"
                      >
                        <QrCode className="w-4 h-4" />
                        Get QR
                      </button>
                    )}
                    {device.status === 'connected' && (
                      <button 
                        onClick={() => handleLogout(device.id)}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm bg-amber-500/10 text-amber-400 hover:bg-amber-500/20 rounded-lg transition-colors border border-amber-500/20"
                      >
                        <LogOut className="w-4 h-4" />
                        Logout
                      </button>
                    )}
                    <button 
                      onClick={() => handleDelete(device.id)}
                      className="flex-none p-2 text-red-400 hover:bg-red-500/10 rounded-lg transition-colors border border-transparent hover:border-red-500/20"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {devices.length === 0 && !loading && (
                <div className="col-span-full py-12 text-center text-slate-500 border border-dashed border-slate-700 rounded-2xl">
                  No devices found. Add one to get started.
                </div>
              )}
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-400" />
              Add New Device
            </h2>
            <form onSubmit={handleAddDevice} className="glass rounded-2xl p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Device Name</label>
                  <input 
                    type="text" 
                    value={newDeviceName}
                    onChange={(e) => setNewDeviceName(e.target.value)}
                    placeholder="e.g. Marketing Phone"
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={!newDeviceName}
                  className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98]"
                >
                  Create Device
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Webhooks Section */}
        <div className="mt-12 grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Webhook className="w-5 h-5 text-indigo-400" />
              Registered Webhooks
            </h2>
            <div className="glass rounded-2xl overflow-hidden">
              <table className="w-full text-left text-sm text-slate-300">
                <thead className="bg-slate-800/50 text-slate-400">
                  <tr>
                    <th className="px-6 py-4 font-medium">Webhook URL</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/50">
                  {webhooks.map((wh) => (
                    <tr key={wh.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-4 flex items-center gap-2">
                        <Link2 className="w-4 h-4 text-indigo-400" />
                        {wh.url}
                      </td>
                      <td className="px-6 py-4">
                        <span className={`px-2 py-1 rounded-full text-xs ${wh.is_active ? 'bg-emerald-500/10 text-emerald-400' : 'bg-slate-500/10 text-slate-400'}`}>
                          {wh.is_active ? 'Active' : 'Inactive'}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <button onClick={() => handleDeleteWebhook(wh.id)} className="text-red-400 hover:text-red-300 p-2 hover:bg-red-400/10 rounded-lg transition-colors">
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                  {webhooks.length === 0 && (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-slate-500">
                        No webhooks registered.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          <div className="space-y-6">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Plus className="w-5 h-5 text-indigo-400" />
              Add Webhook
            </h2>
            <form onSubmit={handleAddWebhook} className="glass rounded-2xl p-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Payload URL</label>
                  <input 
                    type="url" 
                    required
                    value={newWebhookUrl}
                    onChange={(e) => setNewWebhookUrl(e.target.value)}
                    placeholder="https://your-domain.com/webhook"
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1">Secret (Optional)</label>
                  <input 
                    type="text" 
                    value={newWebhookSecret}
                    onChange={(e) => setNewWebhookSecret(e.target.value)}
                    placeholder="For HMAC signature"
                    className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-4 py-2.5 text-slate-200 placeholder:text-slate-600 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all"
                  />
                </div>
                <button 
                  type="submit"
                  disabled={!newWebhookUrl}
                  className="w-full bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-2.5 rounded-lg shadow-lg shadow-indigo-500/20 transition-all active:scale-[0.98]"
                >
                  Register Webhook
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {qrCode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="glass max-w-sm w-full rounded-2xl p-8 relative">
            <button 
              onClick={() => setQrCode(null)}
              className="absolute top-4 right-4 text-slate-400 hover:text-white"
            >
              ✕
            </button>
            <h3 className="text-xl font-semibold text-center mb-6">Scan QR Code</h3>
            <div className="bg-white p-4 rounded-xl flex items-center justify-center mb-6">
              <img src={qrCode.qr} alt="QR Code" className="w-full max-w-[200px]" />
            </div>
            <p className="text-center text-sm text-slate-400">
              Open WhatsApp on your phone and scan this code to connect the device.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
