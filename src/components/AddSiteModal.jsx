import React, { useState } from 'react';
import { X, Check, Copy } from 'lucide-react';
import { supabase } from '../lib/supabase';

function normalizeDomain(input) {
  let domain = input.trim().toLowerCase();
  domain = domain.replace(/^https?:\/\//, '');
  domain = domain.replace(/^www\./, '');
  domain = domain.replace(/\/.*$/, '');
  return domain;
}

const AddSiteModal = ({ open, onClose, onCreated }) => {
  const [domain, setDomain] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [createdSite, setCreatedSite] = useState(null);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const trackerSnippet = createdSite
    ? `<script defer src="${window.location.origin}/tracker.js" data-site="${createdSite.id}"></script>`
    : '';

  const handleClose = () => {
    setDomain('');
    setSaving(false);
    setError(null);
    setCreatedSite(null);
    setCopied(false);
    onClose();
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(trackerSnippet);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const normalized = normalizeDomain(domain);
    if (!normalized) {
      setError('Enter a valid domain, e.g. example.com');
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const { data, error: insertError } = await supabase
        .from('sites')
        .insert({ domain: normalized })
        .select()
        .single();

      if (insertError) throw insertError;
      setCreatedSite(data);
      onCreated(data);
    } catch (err) {
      setError(err.message || 'Could not create the site. Check your Supabase connection.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 p-4"
      onClick={handleClose}
    >
      <div
        className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-gray-900 tracking-tight">
            {createdSite ? 'Site created' : 'Add a site'}
          </h3>
          <button
            className="text-gray-400 hover:text-gray-600 transition-colors"
            onClick={handleClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {createdSite ? (
          <div>
            <div className="flex items-center gap-2 text-green-600 mb-4">
              <Check size={18} />
              <span className="text-sm font-medium">{createdSite.domain}</span>
            </div>
            <p className="text-sm text-gray-600 mb-3">
              Add this snippet to your site's HTML to start tracking page views:
            </p>
            <pre className="bg-gray-50 border border-gray-200 rounded-lg p-3 text-xs text-gray-700 overflow-x-auto mb-3 whitespace-pre-wrap break-all">
              {trackerSnippet}
            </pre>
            <button
              className="w-full flex items-center justify-center gap-2 bg-[#8B5CF6] hover:bg-[#7C3AED] text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors mb-2"
              onClick={handleCopy}
            >
              <Copy size={15} />
              {copied ? 'Copied!' : 'Copy snippet'}
            </button>
            <button
              className="w-full text-sm font-medium text-gray-600 hover:text-gray-900 py-2 transition-colors"
              onClick={handleClose}
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">
              Domain
            </label>
            <input
              type="text"
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              placeholder="example.com"
              className="w-full border border-gray-200 rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#8B5CF6]/40 mb-4"
              autoFocus
            />
            {error && <p className="text-sm text-red-600 mb-4">{error}</p>}
            <button
              type="submit"
              disabled={saving}
              className="w-full bg-[#8B5CF6] hover:bg-[#7C3AED] disabled:opacity-60 text-white text-sm font-medium px-4 py-2.5 rounded-lg transition-colors"
            >
              {saving ? 'Creating…' : 'Create site'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
};

export default AddSiteModal;
