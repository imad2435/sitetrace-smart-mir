import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Trace() {
  const { user } = useContext(AuthContext);

  const [searchQrId, setSearchQrId] = useState('');
  const [traceData, setTraceData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Installation Form States
  const [installedLocation, setInstalledLocation] = useState('');
  const [installError, setInstallError] = useState('');
  const [installLoading, setInstallLoading] = useState(false);

  // Check if active user can log installations (Admin, PM, or QA/QC Engineer)
  const canInstall = user?.role === 'Admin' || user?.role === 'Project Manager' || user?.role === 'QA/QC Engineer';

  // Search/Lookup QR Code history
  const handleSearch = async (e) => {
    e.preventDefault();
    if (!searchQrId) return;

    setError('');
    setTraceData(null);
    setLoading(true);

    try {
      const response = await axios.get(`http://localhost:5000/api/trace/${searchQrId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      setTraceData(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'QR Code ID not found in database');
      setLoading(false);
    }
  };

  // Submit Installation details
  const handleLogInstallation = async (e) => {
    e.preventDefault();
    setInstallError('');
    setInstallLoading(true);

    try {
      const response = await axios.post(
        'http://localhost:5000/api/trace/install',
        { qrCodeId: searchQrId, installedLocation },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      // Instantly update local state to reflect installation success
      setTraceData({
        ...traceData,
        status: 'Installed',
        installedLocation: response.data.installedLocation,
        installedBy: { name: user.name },
        installedAt: response.data.installedAt
      });

      setInstalledLocation('');
      setInstallLoading(false);
    } catch (err) {
      setInstallError(err.response?.data?.message || 'Failed to update installation details');
      setInstallLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-4xl mx-auto">
        {/* Navigation Breadcrumbs */}
        <header className="border-b border-slate-800 pb-6 mb-8">
          <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
            <Link to="/" className="hover:text-blue-400">Workspace</Link>
            <span>/</span>
            <span className="text-slate-200">Material Traceability</span>
          </div>
          <h1 className="text-3xl font-bold text-blue-400">QR Code Traceability scan</h1>
        </header>

        {/* QR Code Lookup search bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
            <div className="flex-grow">
              <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Scan or Enter QR Code ID</label>
              <input
                type="text"
                required
                value={searchQrId}
                onChange={(e) => setSearchQrId(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500 font-mono"
                placeholder="E.g., SITETRACE-QR-647983c27..."
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="sm:self-end bg-blue-500 hover:bg-blue-600 disabled:bg-blue-800 font-semibold px-6 py-3 rounded-xl text-sm transition-colors cursor-pointer shadow-lg shadow-blue-500/10 h-[46px]"
            >
              {loading ? 'Searching...' : '🔍 Lookup Material'}
            </button>
          </form>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm text-center mb-8">
            ⚠️ {error}
          </div>
        )}

        {/* TRACEABILITY REPORT PANEL */}
        {traceData && (
          <div className="space-y-6">
            {/* Status Panel */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider font-mono">Traceability Status</span>
                <div className="flex items-center gap-3 mt-1">
                  <span className="text-xl font-bold text-slate-200">Current State:</span>
                  <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                    traceData.status === 'Installed' 
                      ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
                      : 'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                  }`}>
                    {traceData.status}
                  </span>
                </div>
              </div>

              {/* Display Installation Location Details if status is Installed */}
              {traceData.status === 'Installed' && (
                <div className="bg-slate-800/50 border border-slate-800 p-3 rounded-xl text-sm">
                  <span className="text-xs text-slate-500 block">Installed Location:</span>
                  <strong className="text-emerald-400">📍 {traceData.installedLocation}</strong>
                  <span className="text-xs text-slate-400 block mt-1">By {traceData.installedBy?.name} on {new Date(traceData.installedAt).toLocaleDateString()}</span>
                </div>
              )}
            </div>

            {/* Comprehensive Material Lifecycle History */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 uppercase tracking-wider text-xs font-mono text-slate-400">Material Specification</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm">
                <div>
                  <span className="text-slate-500 text-xs block mb-0.5">Material Name</span>
                  <span className="text-slate-200 font-semibold">{traceData.mir?.materialReceipt?.materialSubmittal?.materialName}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block mb-0.5">Approved Submittal Reference</span>
                  <span className="text-blue-400 font-mono font-semibold">{traceData.mir?.materialReceipt?.materialSubmittal?.submittalNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block mb-0.5">Approved Manufacturer</span>
                  <span className="text-slate-300">{traceData.mir?.materialReceipt?.materialSubmittal?.manufacturer}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block mb-0.5">Vendor / Supplier</span>
                  <span className="text-slate-300">{traceData.mir?.materialReceipt?.materialSubmittal?.vendor}</span>
                </div>
              </div>
            </div>

            {/* QA/QC Inspection details */}
            <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl">
              <h2 className="text-lg font-bold text-slate-200 border-b border-slate-800 pb-3 mb-4 uppercase tracking-wider text-xs font-mono text-slate-400">Inspection & QA/QC Audit</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm mb-4">
                <div>
                  <span className="text-slate-500 text-xs block mb-0.5">MIR Reference No.</span>
                  <span className="text-blue-400 font-mono font-semibold">{traceData.mir?.mirNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 text-xs block mb-0.5">Batch / Heat Number</span>
                  <span className="text-slate-300 font-mono">{traceData.mir?.batchNumber}</span>
                </div>
              </div>

              <div className="bg-slate-800/40 rounded-xl border border-slate-800 p-4 space-y-2 text-xs">
                <span className="text-xs font-bold text-slate-400 block mb-2 font-mono uppercase">Consultant Comments</span>
                <blockquote className="italic text-slate-300 bg-slate-900 p-3 rounded border border-slate-800/80">
                  "{traceData.mir?.consultantRemarks || 'Approved with no comments.'}"
                </blockquote>
                <div className="flex justify-between text-slate-500 mt-2">
                  <span>Signee: <strong className="text-slate-300 font-mono">{traceData.mir?.consultantSignature}</strong></span>
                  <span>Review Date: <strong className="text-slate-300">{new Date(traceData.mir?.reviewedAt).toLocaleDateString()}</strong></span>
                </div>
              </div>
            </div>

            {/* INSTALLATION FORM: Visible only if 'In Stock' and user has permission */}
            {traceData.status === 'In Stock' && (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl border-emerald-500/20">
                <h3 className="text-lg font-bold text-slate-100 mb-1">Log Material Installation</h3>
                <p className="text-slate-400 text-xs mb-4">Record where this approved batch is being deployed in the structure</p>

                {installError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">{installError}</div>}

                {canInstall ? (
                  <form onSubmit={handleLogInstallation} className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-grow">
                      <input
                        type="text"
                        required
                        value={installedLocation}
                        onChange={(e) => setInstalledLocation(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500"
                        placeholder="E.g., Level 7, Block B, Apart. 704 - Conduit Wiring"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={installLoading}
                      className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 text-white font-semibold px-6 py-3 rounded-xl text-sm transition-colors cursor-pointer shadow-lg shadow-emerald-500/10"
                    >
                      {installLoading ? 'Saving...' : 'Log Installation'}
                    </button>
                  </form>
                ) : (
                  <div className="bg-slate-800/40 border border-slate-800/80 rounded-xl p-3 text-xs text-amber-400">
                    🔒 Only Admin, Project Managers, and QA/QC Engineers can update material installation records.
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default Trace;