'use client';

import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import { getReports } from '@/lib/api';
import { ClipboardList, Clock, CheckCircle, AlertTriangle, XCircle, Loader2, MapPin, Calendar, ThumbsUp, Image as ImageIcon, ArrowRight } from 'lucide-react';

type StatusFilter = 'all' | 'pending' | 'in_progress' | 'resolved' | 'rejected';

const STATUS_CONFIG: Record<string, { bg: string; color: string; icon: React.ReactNode; label: string }> = {
  pending:     { bg: '#fef3c7', color: '#92400e', icon: <Clock size={14} />,          label: 'Pending' },
  in_progress: { bg: '#dbeafe', color: '#1e40af', icon: <Loader2 size={14} />,        label: 'In Progress' },
  resolved:    { bg: '#d1fae5', color: '#065f46', icon: <CheckCircle size={14} />,     label: 'Resolved' },
  rejected:    { bg: '#fee2e2', color: '#991b1b', icon: <XCircle size={14} />,         label: 'Rejected' },
};

const CATEGORY_IMAGES: Record<string, string> = {
  pothole: 'https://images.unsplash.com/photo-1594818898109-44704f1098e3?auto=format&fit=crop&w=800&q=80',
  streetlight: 'https://images.unsplash.com/photo-1617953141700-ace986f13467?auto=format&fit=crop&w=800&q=80',
  water: 'https://images.unsplash.com/photo-1583245177184-4ab53e73e26c?auto=format&fit=crop&w=800&q=80',
  sewage: 'https://images.unsplash.com/photo-1621451537084-482c73073a0f?auto=format&fit=crop&w=800&q=80',
  garbage: 'https://images.unsplash.com/photo-1604187351574-c75ca79f5807?auto=format&fit=crop&w=800&q=80',
  other: 'https://images.unsplash.com/photo-1517649763962-0c623066013b?auto=format&fit=crop&w=800&q=80',
};

export default function ComplaintsPage() {
  const [complaints, setComplaints] = useState<any[]>([]);
  const [filter, setFilter] = useState<StatusFilter>('all');
  const [isLoading, setIsLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchComplaints = useCallback(async () => {
    setIsLoading(true);
    try {
      const res = await getReports();
      const allReports = res.data.reports || [];
      // Filter to only the current user's reports
      const userName = localStorage.getItem('cc_user_name') || '';
      const myReports = allReports.filter((r: any) =>
        r.reporter_name === userName || r.user_id === 2 // demo user
      );
      setComplaints(myReports.sort((a: any, b: any) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ));
    } catch {
      setComplaints([]);
    }
    setIsLoading(false);
  }, []);

  useEffect(() => {
    setMounted(true);
    fetchComplaints();
  }, [fetchComplaints]);

  const filtered = filter === 'all'
    ? complaints
    : complaints.filter(c => c.status === filter);

  const counts = {
    all: complaints.length,
    pending: complaints.filter(c => c.status === 'pending').length,
    in_progress: complaints.filter(c => c.status === 'in_progress').length,
    resolved: complaints.filter(c => c.status === 'resolved').length,
    rejected: complaints.filter(c => c.status === 'rejected').length,
  };

  const timeAgo = (dateStr: string) => {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    if (days < 7) return `${days}d ago`;
    return new Date(dateStr).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });
  };

  const filters: { key: StatusFilter; label: string; color: string; icon: React.ReactNode }[] = [
    { key: 'all',         label: 'All',         color: '#475569', icon: <ClipboardList size={14} /> },
    { key: 'pending',     label: 'Pending',     color: '#92400e', icon: <Clock size={14} /> },
    { key: 'in_progress', label: 'In Progress', color: '#1e40af', icon: <Loader2 size={14} /> },
    { key: 'resolved',    label: 'Resolved',    color: '#065f46', icon: <CheckCircle size={14} /> },
    { key: 'rejected',    label: 'Rejected',    color: '#991b1b', icon: <XCircle size={14} /> },
  ];

  if (!mounted) return null;

  return (
    <>
      <Navbar />
      <div className="page-container" style={{ paddingTop: 24, paddingBottom: 64 }}>
        {/* Header */}
        <div className="animate-fade-in-up" style={{ paddingBottom: 28 }}>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
            <ClipboardList size={28} color="#2563eb" /> My Complaints
          </h1>
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
            Track all your reported issues and their current status
          </p>
        </div>

        {/* Stats Summary */}
        <div className="animate-fade-in-up" style={{
          display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28,
        }}>
          {[
            { label: 'Total Filed', value: counts.all, color: '#2563eb', bg: '#eff6ff' },
            { label: 'Pending', value: counts.pending, color: '#f59e0b', bg: '#fffbeb' },
            { label: 'In Progress', value: counts.in_progress, color: '#3b82f6', bg: '#eff6ff' },
            { label: 'Resolved', value: counts.resolved, color: '#10b981', bg: '#ecfdf5' },
          ].map(s => (
            <div key={s.label} style={{
              background: s.bg, borderRadius: 14, padding: '18px 16px', textAlign: 'center',
              border: `1px solid ${s.color}20`,
            }}>
              <div style={{ fontSize: '1.6rem', fontWeight: 900, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: '0.72rem', fontWeight: 600, color: s.color, textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Filter Tabs */}
        <div style={{
          display: 'flex', gap: 8, marginBottom: 24, overflowX: 'auto', paddingBottom: 4,
        }}>
          {filters.map(f => (
            <button
              key={f.key}
              onClick={() => setFilter(f.key)}
              style={{
                padding: '8px 16px', borderRadius: 20,
                border: filter === f.key ? `2px solid ${f.color}` : '2px solid #e2e8f0',
                background: filter === f.key ? `${f.color}12` : 'white',
                color: filter === f.key ? f.color : '#94a3b8',
                fontWeight: 700, fontSize: '0.78rem', cursor: 'pointer',
                display: 'flex', alignItems: 'center', gap: 6,
                whiteSpace: 'nowrap', transition: 'all 0.2s',
              }}
            >
              {f.icon} {f.label}
              <span style={{
                background: filter === f.key ? f.color : '#e2e8f0',
                color: filter === f.key ? 'white' : '#94a3b8',
                padding: '1px 8px', borderRadius: 10, fontSize: '0.7rem', fontWeight: 800,
              }}>
                {counts[f.key]}
              </span>
            </button>
          ))}
        </div>

        {/* Loading */}
        {isLoading && (
          <div style={{ textAlign: 'center', padding: 60, color: '#94a3b8' }}>
            <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 12px' }} />
            <div>Loading your complaints...</div>
          </div>
        )}

        {/* Empty State */}
        {!isLoading && filtered.length === 0 && (
          <div style={{
            textAlign: 'center', padding: '60px 20px',
            background: '#f8fafc', borderRadius: 16, border: '1px solid #e2e8f0',
          }}>
            <ClipboardList size={48} color="#cbd5e1" style={{ margin: '0 auto 16px' }} />
            <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#475569', marginBottom: 6 }}>
              {filter === 'all' ? 'No complaints filed yet' : `No ${filter.replace('_', ' ')} complaints`}
            </h3>
            <p style={{ color: '#94a3b8', fontSize: '0.85rem', marginBottom: 20 }}>
              {filter === 'all' ? 'Report a civic issue to see it tracked here.' : 'Try selecting a different filter.'}
            </p>
            {filter === 'all' && (
              <a href="/report" style={{
                display: 'inline-flex', alignItems: 'center', gap: 6,
                padding: '10px 20px', background: '#2563eb', color: 'white',
                borderRadius: 10, fontWeight: 700, fontSize: '0.85rem', textDecoration: 'none',
              }}>
                <MapPin size={16} /> Report an Issue
              </a>
            )}
          </div>
        )}

        {/* Complaints List */}
        {!isLoading && filtered.length > 0 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {filtered.map((c, idx) => {
              const st = STATUS_CONFIG[c.status] || STATUS_CONFIG.pending;
              const isExpanded = expandedId === c.id;
              const photoUrl = c.photo_url || CATEGORY_IMAGES[c.category] || CATEGORY_IMAGES.other;

              return (
                <div
                  key={c.id}
                  className="animate-fade-in-up"
                  style={{
                    background: 'white', borderRadius: 16,
                    border: '1px solid #e2e8f0',
                    overflow: 'hidden',
                    boxShadow: '0 2px 12px rgba(0,0,0,0.04)',
                    transition: 'all 0.3s',
                    animationDelay: `${idx * 60}ms`,
                  }}
                >
                  {/* Card Header */}
                  <div
                    onClick={() => setExpandedId(isExpanded ? null : c.id)}
                    style={{
                      display: 'flex', alignItems: 'center', gap: 16,
                      padding: '16px 20px', cursor: 'pointer',
                      borderLeft: `4px solid ${st.color}`,
                    }}
                  >
                    {/* Thumbnail */}
                    <div style={{
                      width: 56, height: 56, borderRadius: 12, overflow: 'hidden', flexShrink: 0,
                    }}>
                      <img
                        src={photoUrl}
                        alt={c.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => { (e.target as HTMLImageElement).src = CATEGORY_IMAGES.other; }}
                      />
                    </div>

                    {/* Info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                        <h3 style={{
                          fontSize: '0.95rem', fontWeight: 700, color: '#0f172a',
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', margin: 0,
                        }}>
                          {c.title}
                        </h3>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12, fontSize: '0.75rem', color: '#94a3b8' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <Calendar size={12} /> {timeAgo(c.created_at)}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <MapPin size={12} /> {c.address_text?.split(',')[0] || 'Location'}
                        </span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 3 }}>
                          <ThumbsUp size={12} /> {c.upvotes || 0}
                        </span>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div style={{
                      display: 'flex', alignItems: 'center', gap: 5,
                      padding: '5px 12px', borderRadius: 20,
                      background: st.bg, color: st.color,
                      fontSize: '0.73rem', fontWeight: 700,
                      whiteSpace: 'nowrap', flexShrink: 0,
                    }}>
                      {st.icon} {st.label}
                    </div>

                    {/* Expand arrow */}
                    <ArrowRight size={16} color="#94a3b8" style={{
                      transition: 'transform 0.3s',
                      transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                      flexShrink: 0,
                    }} />
                  </div>

                  {/* Expanded Details */}
                  {isExpanded && (
                    <div style={{
                      padding: '0 20px 20px 20px',
                      borderTop: '1px solid #f1f5f9',
                    }}>
                      <div style={{ paddingTop: 16 }}>
                        {/* Description */}
                        <p style={{ fontSize: '0.88rem', color: '#475569', lineHeight: 1.7, marginBottom: 16 }}>
                          {c.description}
                        </p>

                        {/* Details Grid */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 16 }}>
                          <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 10 }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 3 }}>Category</div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a', textTransform: 'capitalize' }}>{c.category?.replace('_', ' ')}</div>
                          </div>
                          <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 10 }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 3 }}>Ward</div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>Ward {c.ward_number || 'N/A'}</div>
                          </div>
                          <div style={{ background: '#f8fafc', padding: '10px 14px', borderRadius: 10 }}>
                            <div style={{ fontSize: '0.68rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 3 }}>Filed On</div>
                            <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#0f172a' }}>
                              {new Date(c.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                            </div>
                          </div>
                        </div>

                        {/* Full Address */}
                        <div style={{
                          display: 'flex', alignItems: 'flex-start', gap: 8,
                          background: '#f8fafc', padding: '10px 14px', borderRadius: 10, marginBottom: 16,
                        }}>
                          <MapPin size={14} color="#94a3b8" style={{ marginTop: 2, flexShrink: 0 }} />
                          <div style={{ fontSize: '0.82rem', color: '#475569' }}>{c.address_text || 'Location not specified'}</div>
                        </div>

                        {/* Photos */}
                        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
                          {/* Before Photo */}
                          <div style={{ flex: '1 1 200px' }}>
                            <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                              <ImageIcon size={12} /> Before Photo
                            </div>
                            <div style={{ borderRadius: 12, overflow: 'hidden', height: 160, background: '#f1f5f9' }}>
                              <img
                                src={photoUrl}
                                alt="Before"
                                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                onError={(e) => { (e.target as HTMLImageElement).src = CATEGORY_IMAGES.other; }}
                              />
                            </div>
                          </div>

                          {/* After Photo (if resolved) */}
                          {c.status === 'resolved' && c.after_photo_url && (
                            <div style={{ flex: '1 1 200px' }}>
                              <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#10b981', textTransform: 'uppercase', marginBottom: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                                <CheckCircle size={12} /> After Photo (Resolved)
                              </div>
                              <div style={{ borderRadius: 12, overflow: 'hidden', height: 160, background: '#f1f5f9' }}>
                                <img
                                  src={c.after_photo_url}
                                  alt="After"
                                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                />
                              </div>
                            </div>
                          )}
                        </div>

                        {/* Status Timeline */}
                        <div style={{
                          marginTop: 16, padding: '14px 16px',
                          background: st.bg, borderRadius: 12,
                          display: 'flex', alignItems: 'center', gap: 10,
                          border: `1px solid ${st.color}20`,
                        }}>
                          {st.icon}
                          <div>
                            <div style={{ fontSize: '0.82rem', fontWeight: 700, color: st.color }}>
                              Status: {st.label}
                            </div>
                            <div style={{ fontSize: '0.72rem', color: st.color, opacity: 0.8 }}>
                              {c.status === 'pending' && 'Your complaint has been received and is awaiting review by the ward office.'}
                              {c.status === 'in_progress' && 'A team has been assigned and work is underway to resolve this issue.'}
                              {c.status === 'resolved' && 'This issue has been resolved. Thank you for reporting!'}
                              {c.status === 'rejected' && 'This complaint was reviewed and could not be processed. Contact your ward office for details.'}
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}
