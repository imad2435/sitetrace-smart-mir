import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Projects() {
  const { user } = useContext(AuthContext);
  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form States for creating a new project
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [location, setLocation] = useState('');
  const [client, setClient] = useState('');
  const [contractor, setContractor] = useState('');
  const [formError, setFormError] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const canCreate = user?.role === 'Admin' || user?.role === 'Project Manager';

  const fetchProjects = async () => {
    try {
      setLoading(true);
      const response = await axios.get('http://localhost:5000/api/projects', {
        headers: {
          Authorization: `Bearer ${user.token}`,
        },
      });
      setProjects(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch projects');
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchProjects();
    }
  }, [user]);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setFormError('');
    setFormLoading(true);

    try {
      const response = await axios.post(
        'http://localhost:5000/api/projects',
        { name, code, location, client, contractor },
        {
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        }
      );

      setProjects([response.data, ...projects]);
      setName('');
      setCode('');
      setLocation('');
      setClient('');
      setContractor('');
      setShowModal(false);
      setFormLoading(false);
    } catch (err) {
      setFormError(err.response?.data?.message || 'Failed to create project');
      setFormLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-6xl mx-auto">
        {/* Navigation & Header */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center border-b border-slate-800 pb-6 mb-8 gap-4">
          <div>
            <div className="flex items-center gap-2 text-sm text-slate-400 mb-1">
              <Link to="/" className="hover:text-blue-400 transition-colors">Workspace</Link>
              <span>/</span>
              <span className="text-slate-200">Projects Setup</span>
            </div>
            <h1 className="text-3xl font-bold text-blue-400">Construction Projects</h1>
          </div>

          {canCreate && (
            <button
              onClick={() => setShowModal(true)}
              className="bg-blue-500 hover:bg-blue-600 font-semibold px-5 py-3 rounded-xl text-sm transition-colors cursor-pointer shadow-lg shadow-blue-500/10"
            >
              + Create New Project
            </button>
          )}
        </header>

        {error && (
          <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Loading projects database...</p>
          </div>
        ) : projects.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center max-w-xl mx-auto">
            <h2 className="text-xl font-bold text-slate-300 mb-2">No active projects found</h2>
            <p className="text-slate-400 text-sm mb-6">
              Create your first workspace project to start logging material arrivals and issuing Material Inspection Requests (MIRs).
            </p>
            {canCreate && (
              <button
                onClick={() => setShowModal(true)}
                className="bg-blue-500 hover:bg-blue-600 px-5 py-3 rounded-xl text-sm font-semibold cursor-pointer"
              >
                + Register First Project
              </button>
            )}
          </div>
        ) : (
          /* Projects Grid (Now clickable links!) */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <Link
                to={`/projects/${project._id}`} // Links directly to ProjectDetails
                key={project._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl hover:border-blue-500/50 hover:bg-slate-900/80 transition-all flex flex-col justify-between cursor-pointer group"
              >
                <div>
                  <div className="flex justify-between items-start mb-4">
                    <span className="px-2.5 py-1 bg-slate-800 text-slate-300 text-xs font-mono font-bold rounded border border-slate-700 group-hover:border-blue-500/30">
                      {project.code}
                    </span>
                    <span className="text-xs text-slate-500">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold text-slate-200 group-hover:text-blue-400 transition-colors mb-1">
                    {project.name}
                  </h3>
                  <p className="text-slate-400 text-sm mb-4 flex items-center gap-1.5">
                    📍 {project.location}
                  </p>
                </div>

                <div className="border-t border-slate-800/80 pt-4 mt-4 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Client:</span>
                    <span className="text-slate-300 font-medium">{project.client || 'N/A'}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Contractor:</span>
                    <span className="text-slate-300 font-medium">{project.contractor || 'N/A'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* CREATE PROJECT DIALOG/MODAL */}
        {showModal && (
          <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
            <div className="bg-slate-900 border border-slate-800 max-w-lg w-full rounded-2xl p-8 shadow-2xl relative">
              <button
                onClick={() => setShowModal(false)}
                className="absolute top-6 right-6 text-slate-400 hover:text-white font-bold text-lg cursor-pointer"
              >
                ✕
              </button>
              
              <h2 className="text-2xl font-bold text-slate-100 mb-1">Add New Project</h2>
              <p className="text-slate-400 text-sm mb-6">Enter official project registration particulars</p>

              {formError && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xs mb-4">
                  {formError}
                </div>
              )}

              <form onSubmit={handleCreateProject} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Project Name</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500"
                    placeholder="E.g., Al Bustan Residential Tower"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Project Code</label>
                    <input
                      type="text"
                      required
                      value={code}
                      onChange={(e) => setCode(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500 font-mono uppercase"
                      placeholder="E.g., PRJ-2026-01"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Location</label>
                    <input
                      type="text"
                      required
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500"
                      placeholder="City, Country"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Client Name</label>
                  <input
                    type="text"
                    required
                    value={client}
                    onChange={(e) => setClient(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500"
                    placeholder="Real Estate Corp"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Main Contractor</label>
                  <input
                    type="text"
                    required
                    value={contractor}
                    onChange={(e) => setContractor(e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-sm focus:outline-none focus:border-blue-500 text-white placeholder-slate-500"
                    placeholder="Apex Construction Ltd"
                  />
                </div>

                <button
                  type="submit"
                  disabled={formLoading}
                  className="w-full bg-blue-500 hover:bg-blue-600 disabled:bg-blue-800 font-semibold text-white rounded-xl py-3 px-4 text-sm mt-4 cursor-pointer transition-colors"
                >
                  {formLoading ? 'Registering...' : 'Register Project'}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Projects;