import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Loader2, Download, Clock, CheckCircle } from 'lucide-react';
import api from '../lib/axios';
import toast from 'react-hot-toast';
import type { DiagnosticReport } from '../types';

export default function ReportsPage() {
  const [reports, setReports] = useState<DiagnosticReport[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchReports(); }, []);

  const fetchReports = async () => {
    try {
      const res = await api.get('/reports?limit=50');
      if (res.data.success) setReports(res.data.data || []);
    } catch { /* empty state */ }
    finally { setLoading(false); }
  };

  const handleExportPDF = async (report: DiagnosticReport) => {
    try {
      const { default: jsPDF } = await import('jspdf');
      const doc = new jsPDF();

      doc.setFontSize(20);
      doc.text('MediScan AI - Diagnostic Report', 20, 20);

      doc.setFontSize(12);
      doc.text(`Title: ${report.title}`, 20, 40);
      doc.text(`Status: ${report.status}`, 20, 50);
      doc.text(`Date: ${new Date(report.created_at).toLocaleDateString()}`, 20, 60);

      doc.setFontSize(10);
      const summaryLines = doc.splitTextToSize(report.summary || 'No summary', 170);
      doc.text('Summary:', 20, 80);
      doc.text(summaryLines, 20, 90);

      doc.setFontSize(8);
      doc.text('⚠️ This report does not replace professional medical diagnosis.', 20, 270);
      doc.text('For educational, research, and clinical support purposes only.', 20, 276);

      doc.save(`mediscan-report-${report.id.slice(0, 8)}.pdf`);
      toast.success('PDF exported!');
    } catch {
      toast.error('PDF export failed');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-primary-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text">Diagnostic Reports</h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">View and manage diagnostic reports</p>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <FileText className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
          <h3 className="text-lg font-medium text-[var(--text-primary)] mb-2">No reports yet</h3>
          <p className="text-sm text-[var(--text-muted)] mb-4">Create a report from an analysis result</p>
          <Link to="/analyses" className="btn-primary text-sm inline-block">View Analyses</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reports.map((report, i) => (
            <div key={report.id} className="glass-card p-6 animate-fade-in" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-start justify-between mb-3">
                <h3 className="font-medium text-[var(--text-primary)] truncate flex-1">{report.title}</h3>
                <span className={`flex items-center gap-1 text-xs px-2 py-1 rounded-lg ${
                  report.status === 'finalized' ? 'bg-success-400/10 text-success-400' : 'bg-warning-400/10 text-warning-400'
                }`}>
                  {report.status === 'finalized' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                  {report.status}
                </span>
              </div>
              <p className="text-sm text-[var(--text-muted)] line-clamp-2 mb-4">{report.summary || 'No summary'}</p>
              <div className="flex items-center justify-between">
                <span className="text-xs text-[var(--text-muted)]">{new Date(report.created_at).toLocaleDateString()}</span>
                <div className="flex items-center gap-2">
                  <button onClick={() => handleExportPDF(report)} className="p-2 rounded-lg hover:bg-[var(--bg-elevated)] text-[var(--text-muted)] transition-colors" title="Export PDF">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
