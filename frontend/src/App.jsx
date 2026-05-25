import React, { useContext, useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, Link } from 'react-router-dom';
import { AuthContext } from './context/AuthContext';
import Login from './pages/Login';
import Register from './pages/Register';
import Projects from './pages/Projects';
import ProjectDetails from './pages/ProjectDetails';
import Trace from './pages/Trace';
import axios from 'axios';

// ==========================================
// 1. BEAUTIFUL PUBLIC SAAS LANDING PAGE (GUESTS ONLY)
// ==========================================
function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white font-sans selection:bg-blue-500 selection:text-white">
      {/* Public Header/Navbar */}
      <nav className="border-b border-slate-900 bg-slate-950/90 backdrop-blur sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-blue-500/20">ST</span>
            <span className="text-lg font-bold text-slate-100 tracking-tight">SiteTrace</span>
          </div>
          
          <div className="flex items-center gap-6">
            <Link to="/login" className="text-sm font-semibold text-slate-400 hover:text-white transition-colors">
              Log In
            </Link>
            <Link 
              to="/register" 
              className="bg-blue-500 hover:bg-blue-600 text-white font-semibold text-xs px-4 py-2.5 rounded-xl transition-all shadow-lg shadow-blue-500/10"
            >
              Get Started Free
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <header className="max-w-4xl mx-auto px-6 pt-20 pb-16 text-center relative">
        <div className="absolute top-20 left-1/2 -translate-x-1/2 h-72 w-72 bg-blue-500/10 rounded-full filter blur-3xl -z-10"></div>
        
        <span className="px-3 py-1.5 bg-blue-500/10 text-blue-400 text-xs font-bold uppercase tracking-wider rounded-full border border-blue-500/20">
          Introducing SiteTrace Smart MIR
        </span>
        
        <h1 className="text-4xl sm:text-5xl font-extrabold text-slate-100 mt-6 mb-6 leading-[115%] tracking-tight">
          Digital Material Inspection & Traceability for <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 to-purple-500">Modern Engineering</span>
        </h1>
        
        <p className="text-slate-400 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed mb-8">
          Eliminate paper inspection logs, automate receiving tasks, and track material lifecycles from truck deliveries to consultant approval using scannable QR tags [1].
        </p>

        <div className="flex flex-col sm:flex-row justify-center items-center gap-4">
          <Link 
            to="/register" 
            className="w-full sm:w-auto bg-blue-500 hover:bg-blue-600 text-white font-bold px-8 py-4 rounded-xl shadow-xl shadow-blue-500/20 transition-all text-sm"
          >
            Create Your Free Account
          </Link>
          <Link 
            to="/login" 
            className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 font-bold px-8 py-4 rounded-xl transition-all text-sm"
          >
            Log In to Workspace
          </Link>
        </div>
      </header>

      {/* Features Grid Section */}
      <section className="max-w-6xl mx-auto px-6 py-12 border-t border-slate-900">
        <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider text-center font-mono mb-12">Core Enterprise Workspace Capabilities</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {/* Card 1 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="h-10 w-10 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl flex items-center justify-center font-bold text-lg mb-4">📦</div>
            <h3 className="text-lg font-bold text-slate-200 mb-2">Secure Site Receiving Log</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Log truck arrivals, quantities, and delivery notes. Check arrivals in real-time against approved specifications.
            </p>
          </div>
          {/* Card 2 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="h-10 w-10 bg-purple-500/10 text-purple-400 border border-purple-500/20 rounded-xl flex items-center justify-center font-bold text-lg mb-4">📝</div>
            <h3 className="text-lg font-bold text-slate-200 mb-2">Role-Based MIR Workflow</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              QA/QC Engineers raise inspection checklists. Consultants digitally review, sign, and approve materials in seconds.
            </p>
          </div>
          {/* Card 3 */}
          <div className="bg-slate-900/50 border border-slate-900 rounded-2xl p-6 shadow-xl">
            <div className="h-10 w-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center font-bold text-lg mb-4">🔍</div>
            <h3 className="text-lg font-bold text-slate-200 mb-2">QR Code Traceability</h3>
            <p className="text-slate-400 text-xs leading-relaxed">
              Generate scannable QR label stickers for approved batches [1]. Log their exact physical installation coordinates [1].
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-slate-900 mt-20 py-8 text-center text-xs text-slate-600">
        <p>&copy; {new Date().getFullYear()} SiteTrace Engineering Workspaces. All rights reserved.</p>
      </footer>
    </div>
  );
}

// ==========================================
// 2. PRIVATE ENTERPRISE SAAS DASHBOARD (MEMBERS ONLY)
// ==========================================
function Dashboard() {
  const { user, logout } = useContext(AuthContext);
  
  const [stats, setStats] = useState({
    projectsCount: 0,
    recentLogs: []
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const headers = { Authorization: `Bearer ${user.token}` };
        const projectsRes = await axios.get('http://localhost:5000/api/projects', { headers });
        
        let logs = [];
        if (user.role === 'Admin' || user.role === 'Project Manager' || user.role === 'Consultant') {
          const logsRes = await axios.get('http://localhost:5000/api/logs', { headers });
          logs = logsRes.data.slice(0, 5);
        }

        setStats({
          projectsCount: projectsRes.data.length,
          recentLogs: logs
        });
        setLoading(false);
      } catch (err) {
        console.error('Failed to load dashboard statistics', err);
        setLoading(false);
      }
    };

    if (user) {
      fetchDashboardData();
    }
  }, [user]);

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* Navbar */}
      <header className="border-b border-slate-900 bg-slate-950/80 backdrop-blur sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <div className="flex items-center gap-3">
            <span className="h-8 w-8 rounded-lg bg-blue-600 flex items-center justify-center font-bold text-white text-lg shadow-lg shadow-blue-500/20">ST</span>
            <div>
              <h1 className="text-lg font-bold text-slate-100 tracking-tight">SiteTrace <span className="text-blue-400 font-normal">Smart MIR</span></h1>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="hidden sm:block text-right">
              <span className="text-xs text-slate-500 block">Session profile</span>
              <strong className="text-sm text-slate-300">{user?.name}</strong>
            </div>
            <button
              onClick={logout}
              className="bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* HERO BANNER SECTION */}
        <section className="bg-gradient-to-r from-blue-600/10 via-purple-600/5 to-slate-950 border border-blue-500/10 rounded-3xl p-8 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 h-44 w-44 bg-blue-500/5 rounded-full filter blur-3xl -z-10"></div>
          <span className="px-2.5 py-1 bg-blue-500/10 text-blue-400 text-[10px] font-bold uppercase tracking-wider rounded-md border border-blue-500/20">
            {user?.role} Workstation
          </span>
          <h2 className="text-3xl font-extrabold text-slate-100 mt-4 mb-2 tracking-tight">Welcome Back, {user?.name}!</h2>
          <p className="text-slate-400 text-sm max-w-xl leading-relaxed">
            SiteTrace provides fully integrated, digitally signed Material Inspection Requests (MIR) and immutable QR traceability logs for structural quality assurance.
          </p>
        </section>

        {/* METRICS GRID */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="bg-slate-900 border border-slate-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Active Projects</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-slate-200">{loading ? '...' : stats.projectsCount}</span>
              <span className="text-xs text-emerald-400 font-bold">↑ Active</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Verified Materials</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-slate-200">100%</span>
              <span className="text-xs text-blue-400 font-bold">Standard</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Consultant Signees</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-slate-200">Digital</span>
              <span className="text-xs text-blue-400 font-bold">Encrypted</span>
            </div>
          </div>
          <div className="bg-slate-900 border border-slate-900 rounded-2xl p-6 shadow-xl flex flex-col justify-between">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">System Integrity</span>
            <div className="flex items-baseline gap-2 mt-2">
              <span className="text-3xl font-black text-slate-200">Immutable</span>
              <span className="text-xs text-emerald-400 font-bold">Secure</span>
            </div>
          </div>
        </section>

        {/* WORKSPACE SHORTCUTS */}
        <section className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider font-mono text-xs">Workstation Modules</h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <Link
                to="/projects"
                className="bg-slate-900 hover:bg-slate-900/60 border border-slate-900 hover:border-blue-500/30 rounded-2xl p-6 shadow-xl block transition-all group cursor-pointer"
              >
                <div className="h-10 w-10 bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-xl flex items-center justify-center font-bold text-lg mb-4 group-hover:bg-blue-500 group-hover:text-white transition-all">📁</div>
                <h4 className="text-lg font-bold text-slate-200 mb-1 group-hover:text-blue-400 transition-colors">Projects & MAS Setup</h4>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Manage active contract workspaces, register approved material submittals (MAS), and set technical standards.
                </p>
              </Link>

              <Link
                to="/trace"
                className="bg-slate-900 hover:bg-slate-900/60 border border-slate-900 hover:border-emerald-500/30 rounded-2xl p-6 shadow-xl block transition-all group cursor-pointer"
              >
                <div className="h-10 w-10 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl flex items-center justify-center font-bold text-lg mb-4 group-hover:bg-emerald-500 group-hover:text-white transition-all">🔍</div>
                <h4 className="text-lg font-bold text-slate-200 mb-1 group-hover:text-emerald-400 transition-colors">Material Traceability</h4>
                <p className="text-slate-400 text-xs leading-relaxed">
                  Scan and look up approved QR codes to audit material manufacturing, checklists, and log site installation coordinates [1].
                </p>
              </Link>
            </div>
          </div>

          {/* DYNAMIC SYSTEM LOGS FEED */}
          <div className="space-y-6">
            <h3 className="text-lg font-bold text-slate-200 uppercase tracking-wider font-mono text-xs">Live System Stream</h3>
            
            <div className="bg-slate-900 border border-slate-900 rounded-2xl p-6 shadow-xl space-y-4 max-h-[340px] overflow-y-auto">
              {stats.recentLogs.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-slate-500 text-xs">Awaiting site operations logging...</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {stats.recentLogs.map((log) => (
                    <div key={log._id} className="border-b border-slate-800/80 pb-3 last:border-b-0 last:pb-0">
                      <span className="text-[10px] text-slate-500 block font-mono">
                        {new Date(log.createdAt).toLocaleDateString()}
                      </span>
                      <p className="text-slate-300 text-xs font-semibold leading-relaxed mt-0.5">{log.details}</p>
                      <span className="text-[10px] text-blue-400 font-medium block mt-1">
                        By {log.user?.name} ({log.user?.role})
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

// ==========================================
// 3. MAIN ROUTING ENGINE (PUBLIC & MEMBER ROUTING)
// ==========================================
function App() {
  const { user, loading } = useContext(AuthContext);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm">Verifying session...</p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {/* 
          Root path (/): 
          - If logged in -> Redirect to Workspace Dashboard (/workspace)
          - If not logged in -> Show Public Sales Landing Page
        */}
        <Route
          path="/"
          element={!user ? <LandingPage /> : <Navigate to="/workspace" />}
        />

        {/* Protected workspace paths */}
        <Route
          path="/workspace"
          element={user ? <Dashboard /> : <Navigate to="/login" />}
        />
        <Route
          path="/projects"
          element={user ? <Projects /> : <Navigate to="/login" />}
        />
        <Route
          path="/projects/:projectId"
          element={user ? <ProjectDetails /> : <Navigate to="/login" />}
        />
        <Route
          path="/trace"
          element={user ? <Trace /> : <Navigate to="/login" />}
        />

        {/* Public login/register paths (Redirect to /workspace if already logged in) */}
        <Route
          path="/login"
          element={!user ? <Login /> : <Navigate to="/workspace" />}
        />
        <Route
          path="/register"
          element={!user ? <Register /> : <Navigate to="/workspace" />}
        />

        {/* Fallback Catch-all Route */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;