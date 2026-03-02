import { useState, useEffect } from 'react';
import { 
  Users, AppWindow, Activity, 
  DollarSign, Shield, Settings,
  BarChart3, CheckCircle,
  XCircle, Clock, Search, Filter, Download
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart as RePieChart, Pie, Cell } from 'recharts';

interface AdminStats {
  totalUsers: number;
  totalApps: number;
  totalGenerations: number;
  activeSubscriptions: number;
  revenue: number;
  activeUsers: number;
}

interface User {
  id: string;
  email: string;
  name: string;
  plan: string;
  isActive: boolean;
  isAdmin: boolean;
  createdAt: string;
  lastLoginAt: string;
  aiMessagesUsed: number;
  appsCount: number;
}

interface App {
  id: string;
  name: string;
  user: { name: string; email: string };
  status: string;
  createdAt: string;
  deployedAt: string;
}



export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'apps' | 'activity' | 'settings'>('overview');
  const [stats, setStats] = useState<AdminStats>({
    totalUsers: 0,
    totalApps: 0,
    totalGenerations: 0,
    activeSubscriptions: 0,
    revenue: 0,
    activeUsers: 0
  });
  const [users, setUsers] = useState<User[]>([]);
  const [apps, setApps] = useState<App[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  // Mock data - replace with actual API calls
  useEffect(() => {
    // Simulate API call
    setTimeout(() => {
      setStats({
        totalUsers: 1247,
        totalApps: 3421,
        totalGenerations: 8934,
        activeSubscriptions: 456,
        revenue: 28450,
        activeUsers: 89
      });

      setUsers([
        { id: '1', email: 'admin@pakrate.com', name: 'Admin User', plan: 'ENTERPRISE', isActive: true, isAdmin: true, createdAt: '2024-01-01', lastLoginAt: '2024-03-02', aiMessagesUsed: 45, appsCount: 12 },
        { id: '2', email: 'demo@pakrate.com', name: 'Demo User', plan: 'PRO', isActive: true, isAdmin: false, createdAt: '2024-01-15', lastLoginAt: '2024-03-01', aiMessagesUsed: 234, appsCount: 5 },
        { id: '3', email: 'john@example.com', name: 'John Smith', plan: 'STARTER', isActive: true, isAdmin: false, createdAt: '2024-02-01', lastLoginAt: '2024-02-28', aiMessagesUsed: 89, appsCount: 1 },
        { id: '4', email: 'jane@example.com', name: 'Jane Doe', plan: 'TEAM', isActive: true, isAdmin: false, createdAt: '2024-02-10', lastLoginAt: '2024-03-02', aiMessagesUsed: 567, appsCount: 8 },
      ]);

      setApps([
        { id: '1', name: 'CRM Dashboard', user: { name: 'Demo User', email: 'demo@pakrate.com' }, status: 'DEPLOYED', createdAt: '2024-02-01', deployedAt: '2024-02-01' },
        { id: '2', name: 'E-commerce Store', user: { name: 'John Smith', email: 'john@example.com' }, status: 'GENERATED', createdAt: '2024-02-15', deployedAt: '' },
        { id: '3', name: 'Blog Platform', user: { name: 'Jane Doe', email: 'jane@example.com' }, status: 'BUILDING', createdAt: '2024-03-01', deployedAt: '' },
      ]);

      setLoading(false);
    }, 1000);
  }, []);

  const chartData = [
    { name: 'Jan', users: 400, apps: 240, revenue: 2400 },
    { name: 'Feb', users: 600, apps: 380, revenue: 4500 },
    { name: 'Mar', users: 800, apps: 520, revenue: 6800 },
    { name: 'Apr', users: 1000, apps: 680, revenue: 8900 },
    { name: 'May', users: 1247, apps: 850, revenue: 12400 },
    { name: 'Jun', users: 1500, apps: 1100, revenue: 15600 },
  ];

  const planData = [
    { name: 'Starter', value: 600, color: '#39FF14' },
    { name: 'Pro', value: 350, color: '#00C49F' },
    { name: 'Team', value: 80, color: '#FFBB28' },
    { name: 'Enterprise', value: 15, color: '#FF8042' },
  ];

  const filteredUsers = users.filter(u => 
    u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    u.email.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const renderOverview = () => (
    <div className="space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        <StatCard 
          icon={Users} 
          label="Total Users" 
          value={stats.totalUsers.toLocaleString()} 
          trend="+12%"
          trendUp={true}
        />
        <StatCard 
          icon={AppWindow} 
          label="Total Apps" 
          value={stats.totalApps.toLocaleString()} 
          trend="+8%"
          trendUp={true}
        />
        <StatCard 
          icon={Activity} 
          label="Generations" 
          value={stats.totalGenerations.toLocaleString()} 
          trend="+23%"
          trendUp={true}
        />
        <StatCard 
          icon={DollarSign} 
          label="Revenue" 
          value={`$${stats.revenue.toLocaleString()}`} 
          trend="+15%"
          trendUp={true}
        />
        <StatCard 
          icon={Shield} 
          label="Active Subscriptions" 
          value={stats.activeSubscriptions.toLocaleString()} 
          trend="+5%"
          trendUp={true}
        />
        <StatCard 
          icon={Clock} 
          label="Active Now" 
          value={stats.activeUsers.toString()} 
          trend="Live"
          trendUp={true}
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-[#F4F6FF] mb-4">Growth Overview</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1a1f2e" />
              <XAxis dataKey="name" stroke="#A7B1C8" />
              <YAxis stroke="#A7B1C8" />
              <Tooltip 
                contentStyle={{ backgroundColor: '#0E1322', border: '1px solid rgba(255,255,255,0.1)' }}
                labelStyle={{ color: '#F4F6FF' }}
              />
              <Line type="monotone" dataKey="users" stroke="#39FF14" strokeWidth={2} />
              <Line type="monotone" dataKey="apps" stroke="#00C49F" strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="glass-panel p-6">
          <h3 className="text-lg font-semibold text-[#F4F6FF] mb-4">Plan Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <RePieChart>
              <Pie
                data={planData}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={100}
                paddingAngle={5}
                dataKey="value"
              >
                {planData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                contentStyle={{ backgroundColor: '#0E1322', border: '1px solid rgba(255,255,255,0.1)' }}
                labelStyle={{ color: '#F4F6FF' }}
              />
            </RePieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-4">
            {planData.map((plan) => (
              <div key={plan.name} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: plan.color }} />
                <span className="text-sm text-[#A7B1C8]">{plan.name}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold text-[#F4F6FF] mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {[
            { action: 'New user registered', user: 'john@example.com', time: '2 minutes ago', type: 'success' },
            { action: 'App deployed', user: 'demo@pakrate.com', time: '5 minutes ago', type: 'success' },
            { action: 'AI generation completed', user: 'jane@example.com', time: '10 minutes ago', type: 'info' },
            { action: 'Subscription upgraded', user: 'mike@example.com', time: '15 minutes ago', type: 'success' },
            { action: 'Failed login attempt', user: 'unknown', time: '20 minutes ago', type: 'error' },
          ].map((activity, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg bg-white/[0.02]">
              <div className="flex items-center gap-3">
                {activity.type === 'success' && <CheckCircle className="w-5 h-5 text-[#39FF14]" />}
                {activity.type === 'error' && <XCircle className="w-5 h-5 text-red-500" />}
                {activity.type === 'info' && <Activity className="w-5 h-5 text-blue-400" />}
                <div>
                  <p className="text-[#F4F6FF]">{activity.action}</p>
                  <p className="text-sm text-[#A7B1C8]">{activity.user}</p>
                </div>
              </div>
              <span className="text-sm text-[#A7B1C8]">{activity.time}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderUsers = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A7B1C8]" />
          <input
            type="text"
            placeholder="Search users..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-white/[0.04] border border-white/[0.08] rounded-xl text-[#F4F6FF] placeholder:text-[#A7B1C8]/50"
          />
        </div>
        <div className="flex gap-2">
          <button className="btn-secondary flex items-center gap-2">
            <Filter className="w-4 h-4" />
            Filter
          </button>
          <button className="btn-secondary flex items-center gap-2">
            <Download className="w-4 h-4" />
            Export
          </button>
        </div>
      </div>

      <div className="glass-panel overflow-hidden">
        <table className="w-full">
          <thead className="bg-white/[0.04]">
            <tr>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">User</th>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">Plan</th>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">Status</th>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">Apps</th>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">AI Usage</th>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">Last Login</th>
              <th className="px-4 py-3 text-left text-[#A7B1C8] font-medium">Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.map((user) => (
              <tr key={user.id} className="border-t border-white/[0.04]">
                <td className="px-4 py-3">
                  <div>
                    <p className="text-[#F4F6FF] font-medium">{user.name}</p>
                    <p className="text-sm text-[#A7B1C8]">{user.email}</p>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-full text-xs ${
                    user.plan === 'ENTERPRISE' ? 'bg-purple-500/20 text-purple-400' :
                    user.plan === 'TEAM' ? 'bg-blue-500/20 text-blue-400' :
                    user.plan === 'PRO' ? 'bg-[#39FF14]/20 text-[#39FF14]' :
                    'bg-gray-500/20 text-gray-400'
                  }`}>
                    {user.plan}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`flex items-center gap-1 text-sm ${user.isActive ? 'text-[#39FF14]' : 'text-red-400'}`}>
                    {user.isActive ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                    {user.isActive ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-4 py-3 text-[#F4F6FF]">{user.appsCount}</td>
                <td className="px-4 py-3 text-[#F4F6FF]">{user.aiMessagesUsed}</td>
                <td className="px-4 py-3 text-[#A7B1C8]">{user.lastLoginAt}</td>
                <td className="px-4 py-3">
                  <button className="text-[#39FF14] hover:underline text-sm">Edit</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderApps = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-[#F4F6FF]">All Apps</h3>
        <button className="btn-secondary flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {apps.map((app) => (
          <div key={app.id} className="glass-card p-4">
            <div className="flex items-start justify-between mb-3">
              <h4 className="font-medium text-[#F4F6FF]">{app.name}</h4>
              <span className={`px-2 py-1 rounded-full text-xs ${
                app.status === 'DEPLOYED' ? 'bg-[#39FF14]/20 text-[#39FF14]' :
                app.status === 'GENERATED' ? 'bg-blue-500/20 text-blue-400' :
                'bg-amber-500/20 text-amber-400'
              }`}>
                {app.status}
              </span>
            </div>
            <p className="text-sm text-[#A7B1C8] mb-3">by {app.user.name}</p>
            <div className="flex items-center justify-between text-xs text-[#A7B1C8]">
              <span>Created: {app.createdAt}</span>
              {app.deployedAt && <span>Deployed: {app.deployedAt}</span>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const renderSettings = () => (
    <div className="space-y-6">
      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold text-[#F4F6FF] mb-4">System Settings</h3>
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 rounded-lg bg-white/[0.02]">
            <div>
              <p className="text-[#F4F6FF] font-medium">Maintenance Mode</p>
              <p className="text-sm text-[#A7B1C8]">Put the site in maintenance mode</p>
            </div>
            <button className="w-12 h-6 rounded-full bg-white/10 relative transition-colors">
              <span className="absolute left-1 top-1 w-4 h-4 rounded-full bg-white transition-transform" />
            </button>
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-lg bg-white/[0.02]">
            <div>
              <p className="text-[#F4F6FF] font-medium">New User Registration</p>
              <p className="text-sm text-[#A7B1C8]">Allow new users to register</p>
            </div>
            <button className="w-12 h-6 rounded-full bg-[#39FF14] relative transition-colors">
              <span className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white transition-transform" />
            </button>
          </div>
          
          <div className="flex items-center justify-between p-4 rounded-lg bg-white/[0.02]">
            <div>
              <p className="text-[#F4F6FF] font-medium">AI Generation</p>
              <p className="text-sm text-[#A7B1C8]">Enable AI app generation</p>
            </div>
            <button className="w-12 h-6 rounded-full bg-[#39FF14] relative transition-colors">
              <span className="absolute right-1 top-1 w-4 h-4 rounded-full bg-white transition-transform" />
            </button>
          </div>
        </div>
      </div>

      <div className="glass-panel p-6">
        <h3 className="text-lg font-semibold text-[#F4F6FF] mb-4">API Configuration</h3>
        <div className="space-y-4">
          <div>
            <label className="text-sm text-[#A7B1C8] mb-2 block">OpenAI API Key</label>
            <input 
              type="password" 
              value="sk-••••••••••••••••••••••••••••••"
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[#F4F6FF]"
            />
          </div>
          <div>
            <label className="text-sm text-[#A7B1C8] mb-2 block">Stripe Secret Key</label>
            <input 
              type="password" 
              value="sk_••••••••••••••••••••••••••••••"
              className="w-full bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-3 text-[#F4F6FF]"
            />
          </div>
        </div>
      </div>
    </div>
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-[#070A12] flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-[#39FF14] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070A12]">
      {/* Header */}
      <header className="border-b border-white/[0.08] bg-[#070A12]/80 backdrop-blur-xl sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Shield className="w-8 h-8 text-[#39FF14]" />
              <h1 className="text-2xl font-semibold text-[#F4F6FF]">Admin Dashboard</h1>
            </div>
            <div className="flex items-center gap-4">
              <span className="px-3 py-1 rounded-full text-sm bg-[#39FF14]/10 text-[#39FF14]">
                Admin
              </span>
              <button 
                onClick={() => window.location.href = '/'}
                className="text-[#A7B1C8] hover:text-[#F4F6FF]"
              >
                Back to Site
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Sidebar */}
          <nav className="lg:w-64 space-y-2">
            {[
              { id: 'overview', label: 'Overview', icon: BarChart3 },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'apps', label: 'Apps', icon: AppWindow },
              { id: 'activity', label: 'Activity', icon: Activity },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all ${
                  activeTab === item.id 
                    ? 'bg-[#39FF14]/10 text-[#39FF14]' 
                    : 'text-[#A7B1C8] hover:bg-white/[0.04] hover:text-[#F4F6FF]'
                }`}
              >
                <item.icon className="w-5 h-5" />
                {item.label}
              </button>
            ))}
          </nav>

          {/* Content */}
          <main className="flex-1">
            {activeTab === 'overview' && renderOverview()}
            {activeTab === 'users' && renderUsers()}
            {activeTab === 'apps' && renderApps()}
            {activeTab === 'activity' && (
              <div className="glass-panel p-6">
                <h3 className="text-lg font-semibold text-[#F4F6FF] mb-4">System Activity</h3>
                <p className="text-[#A7B1C8]">Activity log coming soon...</p>
              </div>
            )}
            {activeTab === 'settings' && renderSettings()}
          </main>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, trend, trendUp }: { 
  icon: any; 
  label: string; 
  value: string; 
  trend: string;
  trendUp: boolean;
}) {
  return (
    <div className="glass-card p-6">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-[#A7B1C8] text-sm mb-1">{label}</p>
          <p className="text-3xl font-semibold text-[#F4F6FF]">{value}</p>
        </div>
        <div className="w-10 h-10 rounded-lg bg-[#39FF14]/10 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[#39FF14]" />
        </div>
      </div>
      <div className="mt-4 flex items-center gap-2">
        <span className={`text-sm ${trendUp ? 'text-[#39FF14]' : 'text-red-400'}`}>
          {trend}
        </span>
        <span className="text-sm text-[#A7B1C8]">vs last month</span>
      </div>
    </div>
  );
}
