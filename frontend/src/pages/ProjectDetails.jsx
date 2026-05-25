import React, { useState, useEffect, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

function ProjectDetails() {
  const { projectId } = useParams();
  const { user } = useContext(AuthContext);

  const [project, setProject] = useState(null);
  const [submittals, setSubmittals] = useState([]);
  const [receipts, setReceipts] = useState([]);
  const [mirs, setMirs] = useState([]);
  const [logs, setLogs] = useState([]); // State for audit logs
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Tab State ('mas', 'receiving', 'mir', or 'logs')
  const [activeTab, setActiveTab] = useState('mas');

  // Modal 1: MAS States
  const [showMasModal, setShowMasModal] = useState(false);
  const [submittalNumber, setSubmittalNumber] = useState('');
  const [materialName, setMaterialName] = useState('');
  const [specification, setSpecification] = useState('');
  const [manufacturer, setManufacturer] = useState('');
  const [vendor, setVendor] = useState('');
  const [status, setStatus] = useState('Approved');
  const [masFormError, setMasFormError] = useState('');
  const [masFormLoading, setMasFormLoading] = useState(false);

  // Modal 2: Delivery States
  const [showReceiptModal, setShowReceiptModal] = useState(false);
  const [selectedMasId, setSelectedMasId] = useState('');
  const [deliveryNoteNumber, setDeliveryNoteNumber] = useState('');
  const [quantityReceived, setQuantityReceived] = useState('');
  const [unit, setUnit] = useState('Meters');
  const [storageLocation, setStorageLocation] = useState('');
  const [receiptFormError, setReceiptFormError] = useState('');
  const [receiptFormLoading, setReceiptFormLoading] = useState(false);

  // Modal 3: Raise MIR States
  const [showMirModal, setShowMirModal] = useState(false);
  const [targetReceipt, setTargetReceipt] = useState(null);
  const [mirNumber, setMirNumber] = useState('');
  const [batchNumber, setBatchNumber] = useState('');
  const [mtcLink, setMtcLink] = useState('');
  const [checklist, setChecklist] = useState({
    visualCheck: true,
    quantityCheck: true,
    documentationCheck: true,
    dimensionCheck: true
  });
  const [mirFormError, setMirFormError] = useState('');
  const [mirFormLoading, setMirFormLoading] = useState(false);

  // Modal 4: Consultant Review States
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [targetMir, setTargetMir] = useState(null);
  const [reviewStatus, setReviewStatus] = useState('Approved');
  const [consultantRemarks, setConsultantRemarks] = useState('');
  const [consultantSignature, setConsultantSignature] = useState('');
  const [reviewFormError, setReviewFormError] = useState('');
  const [reviewFormLoading, setReviewFormLoading] = useState(false);

  // Modal 5: QR Code Viewer States
  const [showQrModal, setShowQrModal] = useState(false);
  const [selectedMirForQr, setSelectedMirForQr] = useState(null);

  // Role Permissions
  const canCreateMAS = user?.role === 'Admin' || user?.role === 'Project Manager' || user?.role === 'QA/QC Engineer';
  const canReceiveMaterial = user?.role === 'Admin' || user?.role === 'Project Manager' || user?.role === 'Storekeeper';
  const canRaiseMIR = user?.role === 'Admin' || user?.role === 'Project Manager' || user?.role === 'QA/QC Engineer';
  const canReviewMIR = user?.role === 'Admin' || user?.role === 'Consultant';

  // Fetch all databases, including the new Project logs
  const fetchData = async () => {
    try {
      setLoading(true);
      const headers = { Authorization: `Bearer ${user.token}` };

      const [projectRes, submittalsRes, receiptsRes, mirsRes, logsRes] = await Promise.all([
        axios.get(`http://localhost:5000/api/projects/${projectId}`, { headers }),
        axios.get(`http://localhost:5000/api/projects/${projectId}/submittals`, { headers }),
        axios.get(`http://localhost:5000/api/receipts/project/${projectId}`, { headers }),
        axios.get(`http://localhost:5000/api/mirs/project/${projectId}`, { headers }),
        axios.get(`http://localhost:5000/api/logs/project/${projectId}`, { headers }) // Fetch logs
      ]);

      setProject(projectRes.data);
      setSubmittals(submittalsRes.data);
      setReceipts(receiptsRes.data);
      setMirs(mirsRes.data);
      setLogs(logsRes.data); // Save logs

      if (submittalsRes.data.length > 0) {
        setSelectedMasId(submittalsRes.data[0]._id);
      }
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load project workspace');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user && projectId) {
      fetchData();
    }
  }, [user, projectId]);

  // Submit MAS Form & Re-fetch Logs
  const handleCreateSubmittal = async (e) => {
    e.preventDefault();
    setMasFormError('');
    setMasFormLoading(true);

    try {
      await axios.post(
        `http://localhost:5000/api/projects/${projectId}/submittals`,
        { submittalNumber, materialName, specification, manufacturer, vendor, status },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      // Re-fetch all data to ensure lists and audit logs sync instantly
      await fetchData();

      setSubmittalNumber('');
      setMaterialName('');
      setSpecification('');
      setManufacturer('');
      setVendor('');
      setStatus('Approved');
      setShowMasModal(false);
      setMasFormLoading(false);
    } catch (err) {
      setMasFormError(err.response?.data?.message || 'Failed to register submittal');
      setMasFormLoading(false);
    }
  };

  const handleLogDelivery = async (e) => {
    e.preventDefault();
    setReceiptFormError('');
    setReceiptFormLoading(true);

    try {
      await axios.post(
        'http://localhost:5000/api/receipts',
        { project: projectId, materialSubmittal: selectedMasId, deliveryNoteNumber, quantityReceived: Number(quantityReceived), unit, storageLocation },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      await fetchData();

      setDeliveryNoteNumber('');
      setQuantityReceived('');
      setUnit('Meters');
      setStorageLocation('');
      setShowReceiptModal(false);
      setReceiptFormLoading(false);
    } catch (err) {
      setReceiptFormError(err.response?.data?.message || 'Failed to record receipt');
      setReceiptFormLoading(false);
    }
  };

  const openRaiseMirModal = (receipt) => {
    setTargetReceipt(receipt);
    setMirNumber(`MIR-${project.code}-${receipt.deliveryNoteNumber}`);
    setBatchNumber('');
    setMtcLink('');
    setChecklist({ visualCheck: true, quantityCheck: true, documentationCheck: true, dimensionCheck: true });
    setShowMirModal(true);
  };

  const handleRaiseMir = async (e) => {
    e.preventDefault();
    setMirFormError('');
    setMirFormLoading(true);

    try {
      await axios.post(
        'http://localhost:5000/api/mirs',
        { project: projectId, materialReceipt: targetReceipt._id, mirNumber, batchNumber, checklist, mtcLink },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      await fetchData();

      setShowMirModal(false);
      setMirFormLoading(false);
      setActiveTab('mir');
    } catch (err) {
      setMirFormError(err.response?.data?.message || 'Failed to raise MIR request');
      setMirFormLoading(false);
    }
  };

  const openReviewModal = (mir) => {
    setTargetMir(mir);
    setReviewStatus('Approved');
    setConsultantRemarks('');
    setConsultantSignature('');
    setShowReviewModal(true);
  };

  const handleReviewMir = async (e) => {
    e.preventDefault();
    setReviewFormError('');
    setReviewFormLoading(true);

    try {
      await axios.put(
        `http://localhost:5000/api/mirs/${targetMir._id}/review`,
        { status: reviewStatus, consultantRemarks, consultantSignature },
        { headers: { Authorization: `Bearer ${user.token}` } }
      );

      await fetchData();

      setShowReviewModal(false);
      setReviewFormLoading(false);
    } catch (err) {
      setReviewFormError(err.response?.data?.message || 'Failed to submit review');
      setReviewFormLoading(false);
    }
  };

  const openQrModal = (mir) => {
    setSelectedMirForQr(mir);
    setShowQrModal(true);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-white">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-slate-400 text-sm">Loading project specifications...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="min-h-screen bg-slate-950 text-white p-6 flex items-center justify-center">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md text-center shadow-xl">
          <h2 className="text-xl font-bold text-red-400 mb-2">Error Occurred</h2>
          <p className="text-slate-400 text-sm mb-6">{error}</p>
          <Link to="/projects" className="bg-slate-850 border border-slate-700 hover:bg-slate-800 px-4 py-2 rounded-xl text-sm font-semibold transition-colors">Back to Projects List</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumbs & Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
              <Link to="/" className="hover:text-blue-400">Workspace</Link>
              <span>/</span>
              <Link to="/projects" className="hover:text-blue-400">Projects</Link>
              <span>/</span>
              <span className="text-slate-200">{project.code}</span>
            </div>
            <h1 className="text-3xl font-bold text-blue-400">{project.name}</h1>
            <p className="text-slate-400 text-sm flex items-center gap-1.5 mt-1">📍 {project.location}</p>
          </div>

          <div className="flex gap-4">
            {activeTab === 'mas' && canCreateMAS && (
              <button onClick={() => setShowMasModal(true)} className="bg-blue-500 hover:bg-blue-600 font-semibold px-5 py-3 rounded-xl text-sm transition-colors cursor-pointer shadow-lg shadow-blue-500/10">+ Register Material (MAS)</button>
            )}
            {activeTab === 'receiving' && canReceiveMaterial && (
              <button disabled={submittals.length === 0} onClick={() => setShowReceiptModal(true)} className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800/50 disabled:text-emerald-400/50 font-semibold px-5 py-3 rounded-xl text-sm transition-colors cursor-pointer shadow-lg shadow-emerald-500/10">+ Log Material Delivery</button>
            )}
          </div>
        </header>

        {/* Particulars Panel */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl mb-8">
          <h2 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 font-mono">Contract Particulars</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-sm">
            <div><span className="text-slate-500 text-xs block mb-1">Client Name</span><span className="text-slate-200 font-semibold">{project.client}</span></div>
            <div><span className="text-slate-500 text-xs block mb-1">Main Contractor</span><span className="text-slate-200 font-semibold">{project.contractor}</span></div>
            <div><span className="text-slate-500 text-xs block mb-1">Active MIRs</span><span className="text-slate-200 font-semibold">{mirs.length} Inspection Requests</span></div>
            <div><span className="text-slate-500 text-xs block mb-1">System Audit Logs</span><span className="text-slate-200 font-semibold">{logs.length} Total Logs</span></div>
          </div>
        </div>

        {/* TAB WORKSPACE BAR */}
        <div className="flex border-b border-slate-800 mb-6 gap-6 text-sm font-semibold overflow-x-auto scrollbar-none">
          <button onClick={() => setActiveTab('mas')} className={`pb-3 transition-colors cursor-pointer whitespace-nowrap ${activeTab === 'mas' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-blue-400'}`}>Approved Materials (MAS) ({submittals.length})</button>
          <button onClick={() => setActiveTab('receiving')} className={`pb-3 transition-colors cursor-pointer whitespace-nowrap ${activeTab === 'receiving' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-blue-400'}`}>Site Receiving Log ({receipts.length})</button>
          <button onClick={() => setActiveTab('mir')} className={`pb-3 transition-colors cursor-pointer whitespace-nowrap ${activeTab === 'mir' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-blue-400'}`}>Inspection Requests (MIR) ({mirs.length})</button>
          <button onClick={() => setActiveTab('logs')} className={`pb-3 transition-colors cursor-pointer whitespace-nowrap ${activeTab === 'logs' ? 'text-blue-400 border-b-2 border-blue-400' : 'text-slate-400 hover:text-blue-400'}`}>Activity History (Logs) ({logs.length})</button> {/* Added Audit Tab */}
        </div>

        {/* TAB 1: APPROVED MATERIALS */}
        {activeTab === 'mas' && (
          <div>
            {submittals.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-12 text-center max-w-xl mx-auto">
                <h3 className="text-lg font-bold text-slate-400 mb-1">No Approved Materials Registered</h3>
                <p className="text-slate-400 text-sm mb-6">Register approved material submittals (MAS) so that incoming site deliveries can be cross-verified during inspections.</p>
                {canCreateMAS && <button onClick={() => setShowMasModal(true)} className="bg-blue-500 hover:bg-blue-600 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer">+ Add First Material (MAS)</button>}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-800/40 text-xs uppercase tracking-wider text-slate-400">
                        <th className="py-4 px-6">Submittal No.</th>
                        <th className="py-4 px-6">Material Name</th>
                        <th className="py-4 px-6">Specification</th>
                        <th className="py-4 px-6">Manufacturer</th>
                        <th className="py-4 px-6">Vendor</th>
                        <th className="py-4 px-6 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                      {submittals.map((sub) => (
                        <tr key={sub._id} className="hover:bg-slate-800/10 transition-colors">
                          <td className="py-4 px-6 font-mono font-semibold text-blue-400">{sub.submittalNumber}</td>
                          <td className="py-4 px-6 font-semibold text-slate-200">{sub.materialName}</td>
                          <td className="py-4 px-6 text-slate-400">{sub.specification}</td>
                          <td className="py-4 px-6 text-slate-300">{sub.manufacturer}</td>
                          <td className="py-4 px-6 text-slate-300">{sub.vendor}</td>
                          <td className="py-4 px-6 text-right"><span className="px-2.5 py-1 text-xs font-bold rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">{sub.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: Site RECEIVING LOG */}
        {activeTab === 'receiving' && (
          <div>
            {receipts.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-12 text-center max-w-xl mx-auto">
                <h3 className="text-lg font-bold text-slate-400 mb-1">No Site Deliveries Logged</h3>
                <p className="text-slate-400 text-sm mb-6">Log arriving shipments to check quality standards.</p>
                {canReceiveMaterial && submittals.length > 0 && <button onClick={() => setShowReceiptModal(true)} className="bg-emerald-500 hover:bg-emerald-600 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer">+ Log First Delivery Receipt</button>}
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-800/40 text-xs uppercase tracking-wider text-slate-400">
                        <th className="py-4 px-6">Delivery Note No.</th>
                        <th className="py-4 px-6">Material Reference</th>
                        <th className="py-4 px-6">Received Qty</th>
                        <th className="py-4 px-6">Storage Location</th>
                        <th className="py-4 px-6">Received By</th>
                        <th className="py-4 px-6">Delivery Date</th>
                        <th className="py-4 px-6 text-right">Action / Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                      {receipts.map((rec) => (
                        <tr key={rec._id} className="hover:bg-slate-800/10 transition-colors">
                          <td className="py-4 px-6 font-mono font-semibold text-emerald-400">{rec.deliveryNoteNumber}</td>
                          <td className="py-4 px-6">
                            <span className="font-semibold text-slate-200 block">{rec.materialSubmittal?.materialName}</span>
                            <span className="text-xs text-slate-500 font-mono">{rec.materialSubmittal?.submittalNumber}</span>
                          </td>
                          <td className="py-4 px-6 text-slate-300 font-medium">{rec.quantityReceived} {rec.unit}</td>
                          <td className="py-4 px-6 text-slate-300">📦 {rec.storageLocation}</td>
                          <td className="py-4 px-6 text-slate-400">{rec.receivedBy?.name}</td>
                          <td className="py-4 px-6 text-slate-400">{new Date(rec.createdAt).toLocaleDateString()}</td>
                          <td className="py-4 px-6 text-right">
                            {rec.status === 'Pending Inspection' ? (
                              canRaiseMIR ? (
                                <button onClick={() => openRaiseMirModal(rec)} className="bg-blue-500 hover:bg-blue-600 text-xs font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer">Raise MIR</button>
                              ) : (
                                <span className="px-2.5 py-1 text-xs font-bold rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">Pending Inspection</span>
                              )
                            ) : (
                              <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${rec.status === 'Rejected' ? 'bg-red-500/10 border border-red-500/20 text-red-400' : 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'}`}>{rec.status}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: MATERIAL INSPECTION REQUEST (MIR) LIST */}
        {activeTab === 'mir' && (
          <div>
            {mirs.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-12 text-center max-w-xl mx-auto">
                <h3 className="text-lg font-bold text-slate-400 mb-1">No Active Inspections Found</h3>
                <p className="text-slate-400 text-sm mb-6">Inspection requests raised by QA/QC Engineers will appear here for Consultant review and approval.</p>
              </div>
            ) : (
              <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-800/40 text-xs uppercase tracking-wider text-slate-400">
                        <th className="py-4 px-6">MIR Number</th>
                        <th className="py-4 px-6">Material details</th>
                        <th className="py-4 px-6">Batch / Heat No.</th>
                        <th className="py-4 px-6">status</th>
                        <th className="py-4 px-6">Reviewed By</th>
                        <th className="py-4 px-6 text-center">QR code</th>
                        <th className="py-4 px-6 text-right">Review Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 text-sm">
                      {mirs.map((mir) => (
                        <tr key={mir._id} className="hover:bg-slate-800/10 transition-colors">
                          <td className="py-4 px-6 font-mono font-semibold text-blue-400">{mir.mirNumber}</td>
                          <td className="py-4 px-6">
                            <span className="font-semibold text-slate-200 block">{mir.materialReceipt?.materialSubmittal?.materialName}</span>
                            <span className="text-xs text-slate-500 font-mono">DN: {mir.materialReceipt?.deliveryNoteNumber}</span>
                          </td>
                          <td className="py-4 px-6 text-slate-300 font-mono">{mir.batchNumber}</td>
                          <td className="py-4 px-6">
                            <span className={`px-2.5 py-1 text-xs font-bold rounded-full ${
                              mir.status === 'Approved' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' :
                              mir.status === 'Conditionally Approved' ? 'bg-amber-500/10 border border-amber-500/20 text-amber-400' :
                              mir.status === 'Rejected' ? 'bg-red-500/10 border border-red-500/20 text-red-400' :
                              'bg-blue-500/10 border border-blue-500/20 text-blue-400'
                            }`}>
                              {mir.status}
                            </span>
                          </td>
                          <td className="py-4 px-6 text-slate-400">
                            {mir.reviewedBy ? (
                              <div>
                                <span className="block">{mir.reviewedBy.name}</span>
                                <span className="text-xs text-slate-600 block">{new Date(mir.reviewedAt).toLocaleDateString()}</span>
                              </div>
                            ) : 'Awaiting Review'}
                          </td>
                          <td className="py-4 px-6 text-center">
                            {mir.status === 'Approved' || mir.status === 'Conditionally Approved' ? (
                              <button onClick={() => openQrModal(mir)} className="bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold py-1 px-2.5 rounded-lg transition-colors cursor-pointer">🔍 View QR</button>
                            ) : (
                              <span className="text-slate-600 text-xs">—</span>
                            )}
                          </td>
                          <td className="py-4 px-6 text-right">
                            {mir.status === 'Pending Consultant Review' ? (
                              canReviewMIR ? (
                                <button onClick={() => openReviewModal(mir)} className="bg-amber-500 hover:bg-amber-600 text-xs font-bold py-1.5 px-3 rounded-lg text-slate-950 transition-colors cursor-pointer">Review</button>
                              ) : (
                                <span className="text-slate-500 text-xs italic">Awaiting Consultant</span>
                              )
                            ) : (
                              <span className="text-slate-500 text-xs">Reviewed</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: IMMUTABLE AUDIT LOG TIMELINE */}
        {activeTab === 'logs' && (
          <div>
            {logs.length === 0 ? (
              <div className="bg-slate-900/50 border border-slate-800/80 rounded-2xl p-12 text-center max-w-xl mx-auto">
                <h3 className="text-lg font-bold text-slate-400 mb-1">No Project Logs Found</h3>
                <p className="text-slate-400 text-sm">System events and action logs will generate and record here automatically as they occur.</p>
              </div>
            ) : (
              /* Vertical Timeline Layout */
              <div className="max-w-xl mx-auto bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-2xl relative space-y-6">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 font-mono border-b border-slate-800 pb-2">Immutable Project Timeline</h3>
                
                <div className="relative border-l-2 border-slate-800 ml-4 space-y-8">
                  {logs.map((log) => (
                    <div key={log._id} className="relative pl-6">
                      {/* Timeline Node Point icon */}
                      <span className="absolute -left-[9px] top-1 h-4 w-4 rounded-full border-2 border-slate-900 bg-blue-500 shadow-md"></span>
                      
                      <div className="bg-slate-800/40 border border-slate-800/60 p-4 rounded-xl">
                        <span className="text-xs text-slate-500 block mb-1 font-mono">
                          {new Date(log.createdAt).toLocaleString()}
                        </span>
                        <p className="text-slate-200 text-sm font-medium">{log.details}</p>
                        <span className="text-xs text-slate-400 block mt-2">
                          Triggered by: <strong className="text-slate-300">{log.user?.name}</strong> ({log.user?.role})
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* MODAL 1: ADD APPROVED MATERIAL (MAS) */}
        {showMasModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-fade-in">
            <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl p-8 shadow-2xl relative">
              <button onClick={() => setShowMasModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-lg cursor-pointer">✕</button>
              <h2 className="text-2xl font-bold text-slate-100 mb-1">Register Approved Material (MAS)</h2>
              <p className="text-slate-400 text-sm mb-6">Link an approved material specification to this project workspace</p>
              {masFormError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">{masFormError}</div>}
              <form onSubmit={handleCreateSubmittal} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Submittal Number</label>
                    <input type="text" required value={submittalNumber} onChange={(e) => setSubmittalNumber(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white font-mono uppercase placeholder-slate-500" placeholder="E.g., MAS-MEP-001" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Status</label>
                    <select value={status} onChange={(e) => setStatus(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white cursor-pointer">
                      <option value="Approved">Approved</option>
                      <option value="Approved with Comments">Approved with Comments</option>
                      <option value="Under Review">Under Review</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Material Name</label>
                  <input type="text" required value={materialName} onChange={(e) => setMaterialName(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="E.g., 4-Core 240sqmm Copper XLPE Cable" />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Technical Specification</label>
                  <input type="text" required value={specification} onChange={(e) => setSpecification(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="E.g., BS 5467 Standards" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Manufacturer</label>
                    <input type="text" required value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="Ducab" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Vendor</label>
                    <input type="text" required value={vendor} onChange={(e) => setVendor(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="Emirates Electrical" />
                  </div>
                </div>
                <button type="submit" disabled={masFormLoading} className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-800 font-semibold text-white rounded-xl py-3 px-4 text-sm mt-4 cursor-pointer">{masFormLoading ? 'Registering...' : 'Register Approved Material'}</button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: LOG INCOMING SITE MATERIAL DELIVERY RECEIPT */}
        {showReceiptModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl p-8 shadow-2xl relative">
              <button onClick={() => setShowReceiptModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-lg cursor-pointer">✕</button>
              <h2 className="text-2xl font-bold text-slate-100 mb-1">Log Arriving Material Receipt</h2>
              <p className="text-slate-400 text-sm mb-6">Record incoming warehouse shipments</p>
              {receiptFormError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">{receiptFormError}</div>}
              <form onSubmit={handleLogDelivery} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Select Approved Material (MAS)</label>
                  <select value={selectedMasId} onChange={(e) => setSelectedMasId(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white cursor-pointer">
                    {submittals.map((sub) => (
                      <option key={sub._id} value={sub._id}>{sub.submittalNumber} — {sub.materialName}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Delivery Note (DN) Number</label>
                  <input type="text" required value={deliveryNoteNumber} onChange={(e) => setDeliveryNoteNumber(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white font-mono uppercase placeholder-slate-500" placeholder="E.g., DN-7798364" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Quantity Received</label>
                    <input type="number" required value={quantityReceived} onChange={(e) => setQuantityReceived(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="500" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Unit</label>
                    <select value={unit} onChange={(e) => setUnit(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white cursor-pointer">
                      <option value="Meters">Meters</option>
                      <option value="Drums">Drums</option>
                      <option value="Tons">Tons</option>
                      <option value="Boxes">Boxes</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Site Storage Location</label>
                  <input type="text" required value={storageLocation} onChange={(e) => setStorageLocation(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="E.g., Section B" />
                </div>
                <button type="submit" disabled={receiptFormLoading} className="w-full bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-800 font-semibold text-white rounded-xl py-3 px-4 text-sm mt-4 cursor-pointer">{receiptFormLoading ? 'Recording delivery...' : 'Record Material Delivery'}</button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 3: RAISE MIR */}
        {showMirModal && targetReceipt && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl p-8 shadow-2xl relative">
              <button onClick={() => setShowMirModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-lg cursor-pointer">✕</button>
              <h2 className="text-2xl font-bold text-slate-100 mb-1">Raise Material Inspection (MIR)</h2>
              <p className="text-slate-400 text-sm mb-4">Raise quality testing for Delivery Note <strong className="text-emerald-400 font-mono">{targetReceipt.deliveryNoteNumber}</strong></p>
              {mirFormError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">{mirFormError}</div>}
              <form onSubmit={handleRaiseMir} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">MIR Number</label>
                    <input type="text" required value={mirNumber} onChange={(e) => setMirNumber(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white font-mono uppercase" />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Factory Heat/Batch No.</label>
                    <input type="text" required value={batchNumber} onChange={(e) => setBatchNumber(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white font-mono placeholder-slate-500" placeholder="E.g., HT-8874" />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Test Certificate (MTC) Link</label>
                  <input type="text" value={mtcLink} onChange={(e) => setMtcLink(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="E.g., http://cert-server.com/mtc-01.pdf" />
                </div>
                <div className="bg-slate-800/40 p-4 rounded-xl border border-slate-800 space-y-3">
                  <span className="block text-xs font-bold text-slate-400 block mb-2 font-mono uppercase">QA/QC Technical Checklist</span>
                  <label className="flex items-center gap-3 cursor-pointer select-none text-sm text-slate-300"><input type="checkbox" checked={checklist.visualCheck} onChange={(e) => setChecklist({ ...checklist, visualCheck: e.target.checked })} className="h-4 w-4 bg-slate-900 border-slate-700 text-blue-500 rounded" />Visual inspection</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none text-sm text-slate-300"><input type="checkbox" checked={checklist.quantityCheck} onChange={(e) => setChecklist({ ...checklist, quantityCheck: e.target.checked })} className="h-4 w-4 bg-slate-900 border-slate-700 text-blue-500 rounded" />Quantity matches DN</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none text-sm text-slate-300"><input type="checkbox" checked={checklist.documentationCheck} onChange={(e) => setChecklist({ ...checklist, documentationCheck: e.target.checked })} className="h-4 w-4 bg-slate-900 border-slate-700 text-blue-500 rounded" />Documentation check</label>
                  <label className="flex items-center gap-3 cursor-pointer select-none text-sm text-slate-300"><input type="checkbox" checked={checklist.dimensionCheck} onChange={(e) => setChecklist({ ...checklist, dimensionCheck: e.target.checked })} className="h-4 w-4 bg-slate-900 border-slate-700 text-blue-500 rounded" />Dimensions comply with MAS</label>
                </div>
                <button type="submit" disabled={mirFormLoading} className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-800 font-semibold text-white rounded-xl py-3 px-4 text-sm mt-4 cursor-pointer">{mirFormLoading ? 'Submitting request...' : 'Raise Inspection Request (MIR)'}</button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 4: CONSULTANT REVIEW & DIGITAL SIGNATURE */}
        {showReviewModal && targetMir && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl p-8 shadow-2xl relative">
              <button onClick={() => setShowReviewModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-lg cursor-pointer">✕</button>
              <h2 className="text-2xl font-bold text-slate-100 mb-1">Consultant Material Review</h2>
              <p className="text-slate-400 text-sm mb-4">Submit final inspection comments for <strong className="text-blue-400 font-mono">{targetMir.mirNumber}</strong></p>
              {reviewFormError && <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">{reviewFormError}</div>}
              <form onSubmit={handleReviewMir} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Approval Decision</label>
                  <select value={reviewStatus} onChange={(e) => setReviewStatus(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white cursor-pointer font-bold">
                    <option value="Approved" className="text-emerald-400">Approved</option>
                    <option value="Conditionally Approved" className="text-amber-400">Conditionally Approved</option>
                    <option value="Rejected" className="text-red-400">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Remarks</label>
                  <textarea required value={consultantRemarks} onChange={(e) => setConsultantRemarks(e.target.value)} rows="3" className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500" placeholder="Write remarks..."></textarea>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Digital Signature</label>
                  <input type="text" required value={consultantSignature} onChange={(e) => setConsultantSignature(e.target.value)} className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500 font-mono" placeholder="E.g., J.D." />
                </div>
                <button type="submit" disabled={reviewFormLoading} className="w-full bg-amber-500 hover:bg-amber-600 disabled:bg-amber-800 text-slate-950 font-bold rounded-xl py-3 px-4 text-sm mt-4 cursor-pointer">{reviewFormLoading ? 'Submitting decision...' : 'Submit Approval'}</button>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 5: PRINTABLE QR CODE VIEWER */}
        {showQrModal && selectedMirForQr && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 font-sans">
            <div className="bg-slate-900 border border-slate-800 max-w-sm w-full rounded-2xl p-8 shadow-2xl relative text-center">
              <button onClick={() => setShowQrModal(false)} className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-lg cursor-pointer print:hidden">✕</button>
              <div id="printable-qr-label" className="flex flex-col items-center justify-center p-4 bg-white text-slate-950 rounded-xl border border-slate-200">
                <span className="text-xs font-extrabold text-blue-600 font-mono uppercase tracking-wider mb-1">SiteTrace Smart MIR</span>
                <span className="text-[10px] font-bold text-slate-500 mb-4">{project.name}</span>
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=SITETRACE-QR-${selectedMirForQr._id}`} alt="Material QR Code Label" className="w-44 h-44 border border-slate-200 p-2 rounded-lg bg-white mb-4" />
                <span className="text-sm font-black font-mono tracking-tight text-slate-900">{selectedMirForQr.mirNumber}</span>
                <span className="text-[11px] font-semibold text-slate-600 mt-0.5">Batch: {selectedMirForQr.batchNumber}</span>
                <span className="text-[10px] text-slate-500 mt-2 font-mono">status: APPROVED</span>
              </div>
              <button onClick={() => window.print()} className="w-full bg-blue-500 hover:bg-blue-600 text-white font-semibold rounded-xl py-3 px-4 text-sm mt-6 cursor-pointer print:hidden">🖨️ Print Label Sticker</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default ProjectDetails;