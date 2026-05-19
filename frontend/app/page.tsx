'use client';

import { useState, useEffect, useRef, useLayoutEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '@/components/LanguageSwitcher';
import Navbar from '@/components/Navbar';
import { getUsers, deleteUser, getReports, verifyReport } from '@/lib/api';
import toast from 'react-hot-toast';
import { MapPin, BarChart2, MessageSquare, Bell, Inbox, CheckCircle, Users, Landmark, Camera, Shield, Search, Video } from 'lucide-react';

const FEATURES: { icon: React.ReactNode, title: string, desc: string, href: string, color: string }[] = [
  { icon: <MapPin size={24} />, title: 'Report an Issue',         desc: 'Spot a pothole, broken streetlight, or garbage pileup? Pin it on the map and notify your ward officials instantly.',                       href: '/report',  color: '#ef4444' },
  { icon: <BarChart2 size={24} />, title: 'Budget Transparency',     desc: 'Track how your tax money is being spent. View department-wise allocations, expenditures, and utilization rates in real time.',              href: '/budget',  color: '#1a4fa0' },
  { icon: <MessageSquare size={24} />, title: 'Community Forum',          desc: 'Join ward-level discussions, upvote issues that matter, and collaborate with fellow citizens to drive civic change.',                      href: '/forum',   color: '#10b981' },
  { icon: <Bell size={24} />, title: 'Local Alerts & Advisories', desc: 'Stay informed about road closures, weather warnings, water supply disruptions, and civic events happening in your area.',                href: '/alerts',  color: '#f59e0b' },
  { icon: <Inbox size={24} />, title: 'Citizen Hub',              desc: 'Your one-stop civic dashboard — verify your residency, view your profile, and access all government services in one place.',              href: '/hub',     color: '#8b5cf6' },
];

const STATS: { valueKey: string, label: string, icon: React.ReactNode, value: string }[] = [
  { valueKey: 'home.stats_reports_val', label: 'home.stats_reports', icon: <MapPin size={24} />, value: '12,847' },
  { valueKey: 'home.stats_resolved_val', label: 'home.stats_resolved', icon: <CheckCircle size={24} />, value: '9,204'  },
  { valueKey: 'home.stats_users_val', label: 'home.stats_users', icon: <Users size={24} />, value: '38,500' },
];

export default function Home() {
  const { t } = useTranslation();
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userName, setUserName] = useState('');
  const [userRole, setUserRole] = useState('');
  const [isMounted, setIsMounted] = useState(false);

  // GSAP parallax refs
  const parallaxSectionRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const cardsLayerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const token = localStorage.getItem('cc_token');
    setIsLoggedIn(!!token);
    setUserName(localStorage.getItem('cc_user_name') || '');
    setUserRole(localStorage.getItem('cc_user_role') || '');
    setIsMounted(true);
  }, []);

  // GSAP ScrollTrigger parallax
  useEffect(() => {
    if (!isMounted || !isLoggedIn || userRole === 'admin') return;

    let ctx: any;
    const initGSAP = async () => {
      try {
        const gsapModule = await import('gsap');
        const scrollTriggerModule = await import('gsap/ScrollTrigger');
        const gsap = gsapModule.default || gsapModule.gsap;
        const ScrollTrigger = scrollTriggerModule.default || scrollTriggerModule.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        if (!parallaxSectionRef.current || !bgLayerRef.current || !cardsLayerRef.current) return;

        ctx = gsap.context(() => {
          // Each card flies in from below with stagger as you scroll
          cardRefs.current.forEach((card, i) => {
            if (!card) return;
            gsap.fromTo(card,
              { y: 180 + (i * 40), opacity: 0, scale: 0.85, rotateX: 8 },
              {
                y: 0, opacity: 1, scale: 1, rotateX: 0,
                duration: 1,
                ease: 'power3.out',
                scrollTrigger: {
                  trigger: card,
                  start: 'top 100%',
                  end: 'top 55%',
                  scrub: 0.5,
                }
              }
            );
          });

        }, parallaxSectionRef);
      } catch (err) {
        console.warn('GSAP not available:', err);
      }
    };

    initGSAP();

    return () => {
      if (ctx) ctx.revert();
    };
  }, [isMounted, isLoggedIn, userRole]);

  // Prevent hydration flash
  if (!isMounted) return null;

  // ─── LOGGED OUT: Landing Page ───────────────────────────────────────────────
  if (!isLoggedIn) {
    return (
      <LoggedOutLanding router={router} t={t} />
    );
  }

  // ─── LOGGED IN: Admin Dashboard ─────────────────────────────────────────────
  if (userRole === 'admin') {
    return <AdminDashboard />;
  }

  // ─── LOGGED IN: Dashboard ───────────────────────────────────────────────────
  return (
    <>
      <Navbar />
      <main>
        {/* Hero */}
        <section style={{
          backgroundImage: 'linear-gradient(135deg, rgba(15,45,92,0.6) 0%, rgba(26,79,160,0.5) 100%), url("/hero-bg.jpeg")',
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          color: 'white', padding: '72px 0 88px', position: 'relative', overflow: 'hidden',
        }}>
          <div style={{ position: 'absolute', top: -80, right: -80, width: 420, height: 420, borderRadius: '50%', background: 'rgba(255,255,255,0.04)' }} />
          <div style={{ position: 'absolute', bottom: -60, left: -60, width: 320, height: 320, borderRadius: '50%', background: 'rgba(245,158,11,0.07)' }} />

          <div className="page-container" style={{ position: 'relative', zIndex: 1, textAlign: 'center' }}>
            <h1 style={{ fontSize: 'clamp(2rem, 4.5vw, 3.2rem)', fontWeight: 900, lineHeight: 1.18, marginBottom: 14, letterSpacing: '-0.03em' }}>
              Welcome back{userName ? ', ' + userName.split(' ')[0] : ''}!
            </h1>
            <p style={{ fontSize: '1rem', color: 'rgba(255,255,255,0.7)', lineHeight: 1.75, marginBottom: 36, maxWidth: 520, margin: '0 auto 36px' }}>
              Your community dashboard is ready. Report issues, track budgets, and engage with your ward.
            </p>
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
              {userRole !== 'government' && (
                <Link href="/report" className="btn-accent" style={{ padding: '13px 26px', fontSize: '0.95rem' }}>
                  <MapPin size={18} /> Report an Issue
                </Link>
              )}
              {userRole === 'government' && (
                <Link href="/budget" className="btn-accent" style={{ padding: '13px 26px', fontSize: '0.95rem' }}>
                  <BarChart2 size={18} /> Manage Budget
                </Link>
              )}
              <Link href="/forum" className="btn-secondary" style={{ padding: '13px 26px', fontSize: '0.95rem', borderColor: 'rgba(255,255,255,0.4)', color: 'white' }}>
                <MessageSquare size={18} /> Community Forum
              </Link>
            </div>
          </div>
        </section>

        {/* Stats Bar */}
        <section style={{ background: 'white', borderBottom: '1px solid #e2e8f0' }}>
          <div className="page-container">
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 0 }}>
              {STATS.map((s, i) => (
                <div key={s.label} className="animate-fade-in-up" style={{
                  padding: '24px', textAlign: 'center',
                  borderRight: i < 2 ? '1px solid #e2e8f0' : 'none',
                  animationDelay: `${i * 100}ms`,
                }}>
                  <div className="icon-float" style={{ fontSize: '1.4rem', marginBottom: 4 }}>{s.icon}</div>
                  <div style={{ fontSize: '1.8rem', fontWeight: 900, color: '#1a4fa0' }}>{s.value}</div>
                  <div style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', marginTop: 4 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Feature Cards — GSAP ScrollTrigger Parallax */}
        <section
          ref={parallaxSectionRef}
          style={{
            position: 'relative',
            padding: 0,
            background: 'linear-gradient(160deg, #0f172a 0%, #1e3a5f 30%, #1a4fa0 60%, #2563eb 100%)',
            minHeight: '200vh',
          }}
        >
          {/* ── Background Layer — STICKY at viewport center ── */}
          <div
            ref={bgLayerRef}
            style={{
              position: 'sticky',
              top: 0,
              height: '100vh',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none',
              zIndex: 0,
            }}
          >
            {/* Main "CivicConnect" text */}
            <div style={{
              fontSize: 'clamp(3.5rem, 10vw, 8rem)',
              fontWeight: 900,
              letterSpacing: '-0.04em',
              background: 'linear-gradient(135deg, #f59e0b 0%, #fbbf24 40%, #fcd34d 70%, #fef08a 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              lineHeight: 1,
              userSelect: 'none',
              textAlign: 'center',
              filter: 'drop-shadow(0 4px 20px rgba(245,158,11,0.3))',
            }}>
              CivicConnect
            </div>
            {/* Kannada subtitle */}
            <div style={{
              fontSize: 'clamp(1.8rem, 5vw, 3.5rem)',
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: 'rgba(255,255,255,0.15)',
              lineHeight: 1,
              userSelect: 'none',
              marginTop: 12,
              textAlign: 'center',
            }}>
              ನಾಗರಿಕ ಸಂಪರ್ಕ
            </div>
            {/* Decorative rings */}
            <div style={{
              position: 'absolute',
              width: 420, height: 420, borderRadius: '50%',
              border: '2px solid rgba(245,158,11,0.08)',
              top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            }} />
            <div style={{
              position: 'absolute',
              width: 600, height: 600, borderRadius: '50%',
              border: '1.5px solid rgba(255,255,255,0.05)',
              top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            }} />
            <div style={{
              position: 'absolute',
              width: 800, height: 800, borderRadius: '50%',
              border: '1px solid rgba(255,255,255,0.03)',
              top: '50%', left: '50%', transform: 'translate(-50%,-50%)',
            }} />
            {/* Glowing orbs */}
            <div style={{
              position: 'absolute', top: '20%', left: '15%',
              width: 200, height: 200, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(245,158,11,0.12) 0%, transparent 70%)',
            }} />
            <div style={{
              position: 'absolute', bottom: '15%', right: '10%',
              width: 280, height: 280, borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(99,102,241,0.1) 0%, transparent 70%)',
            }} />
          </div>

          {/* ── Foreground Layer (cards scroll over the stuck background) ── */}
          <div
            ref={cardsLayerRef}
            style={{
              position: 'relative',
              zIndex: 1,
              marginTop: '-50vh',
              paddingBottom: 120,
            }}
          >
            <div className="page-container">
              <div style={{ textAlign: 'center', marginBottom: 48 }}>
                <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: 'white', marginBottom: 10 }}>
                  Everything you need to engage with your city
                </h2>
                <p style={{ color: 'rgba(255,255,255,0.6)', fontSize: '0.95rem' }}>Built for Bengaluru's 1.2 crore citizens — in English and ಕನ್ನಡ</p>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 24, maxWidth: 640, margin: '0 auto' }}>
                {FEATURES.filter(f => !(userRole === 'government' && f.href === '/report')).map((f, i) => (
                  <Link
                    key={f.href}
                    href={f.href}
                    ref={(el: HTMLAnchorElement | null) => { cardRefs.current[i] = el; }}
                    style={{
                      padding: 28, textDecoration: 'none', color: 'inherit',
                      display: 'block',
                      opacity: 0,
                      background: 'white',
                      borderRadius: 18,
                      border: `2px solid rgba(255,255,255,0.4)`,
                      borderTop: `3px solid ${f.color}`,
                      boxShadow: `0 4px 20px rgba(0,0,0,0.1)`,
                      transition: 'border-color 0.4s ease, box-shadow 0.4s ease, transform 0.35s ease',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = f.color;
                      e.currentTarget.style.boxShadow = `0 0 15px ${f.color}40, 0 0 30px ${f.color}20, 0 8px 30px rgba(0,0,0,0.12)`;
                      e.currentTarget.style.transform = 'translateY(-4px)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = 'rgba(255,255,255,0.4)';
                      e.currentTarget.style.boxShadow = '0 4px 20px rgba(0,0,0,0.1)';
                      e.currentTarget.style.transform = 'translateY(0)';
                    }}
                  >
                    <div style={{
                      width: 50, height: 50, borderRadius: 14, background: `${f.color}15`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.4rem', marginBottom: 14,
                    }}>{f.icon}</div>
                    <h3 style={{ fontSize: '1rem', fontWeight: 700, marginBottom: 6, color: '#0f172a' }}>{f.title}</h3>
                    <p style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.65 }}>{f.desc}</p>
                    <div style={{ marginTop: 14, fontSize: '0.78rem', fontWeight: 700, color: f.color }}>
                      {t('common.learnMore', 'Learn More')} →
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer style={{ background: 'var(--color-primary-dark)', color: 'rgba(255,255,255,0.6)', padding: '28px 0', textAlign: 'center', fontSize: '0.82rem' }}>
          <div className="page-container">
            <div style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 700, marginBottom: 6, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
              <Landmark size={14} /> CivicConnect — ನಾಗರಿಕ ಸಂಪರ್ಕ
            </div>
            <div>Bengaluru, Karnataka · BBMP · {new Date().getFullYear()}</div>
          </div>
        </footer>
      </main>
    </>
  );
}

/* ── Logged-out Landing with Alternating Video Background ── */
function LoggedOutLanding({ router, t }: { router: any; t: any }) {
  const [activeVideo, setActiveVideo] = useState(0); // 0 = city, 1 = cleaning

  useEffect(() => {
    const interval = setInterval(() => {
      setActiveVideo(prev => (prev === 0 ? 1 : 0));
    }, 10000); // Switch every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const videoStyle = (isActive: boolean): React.CSSProperties => ({
    position: 'absolute',
    top: 0,
    left: 0,
    width: '100%',
    height: '100%',
    objectFit: 'cover',
    opacity: isActive ? 1 : 0,
    transition: 'opacity 1.5s ease-in-out',
    pointerEvents: 'none',
  });

  return (
    <div style={{
      minHeight: '100vh', position: 'relative', color: 'white',
      display: 'flex', flexDirection: 'column', overflow: 'hidden',
    }}>
      {/* ── Background Videos ── */}
      <video
        key="city"
        autoPlay
        loop
        muted
        playsInline
        style={videoStyle(activeVideo === 0)}
        src="/videos/city_bg_video.mp4"
      />
      <video
        key="cleaning"
        autoPlay
        loop
        muted
        playsInline
        style={videoStyle(activeVideo === 1)}
        src="/videos/cleaning_bg_video.mp4"
      />

      {/* Dark overlay for readability */}
      <div style={{
        position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
        background: 'linear-gradient(135deg, rgba(15,45,92,0.82) 0%, rgba(26,79,160,0.75) 60%, rgba(30,64,175,0.8) 100%)',
        zIndex: 1,
      }} />

      {/* Top Bar */}
      <header style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 40px', position: 'relative', zIndex: 10,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="animate-float-slow" style={{
            width: 42, height: 42, background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
            borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.3rem', boxShadow: '0 4px 16px rgba(245,158,11,0.4)',
          }}>
            <Landmark size={24} color="#0f172a" />
          </div>
          <div>
            <div style={{ fontWeight: 900, fontSize: '1.05rem', letterSpacing: '-0.02em' }}>CivicConnect</div>
            <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.65rem' }}>ನಾಗರಿಕ ಸಂಪರ್ಕ</div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <LanguageSwitcher />
          <button
            onClick={() => router.push('/login')}
            style={{
              padding: '9px 22px', background: 'rgba(255,255,255,0.15)',
              border: '1.5px solid rgba(255,255,255,0.35)', borderRadius: 10,
              color: 'white', fontWeight: 700, fontSize: '0.87rem', cursor: 'pointer',
              backdropFilter: 'blur(8px)', transition: 'all 0.2s', letterSpacing: '0.01em',
            }}
            onMouseEnter={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.25)';
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.6)';
            }}
            onMouseLeave={e => {
              (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.15)';
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'rgba(255,255,255,0.35)';
            }}
          >
            Sign In / Register
          </button>
        </div>
      </header>

      {/* Hero Content */}
      <main style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 40px 80px', position: 'relative', zIndex: 2,
      }}>
        <div style={{ textAlign: 'center', maxWidth: 780, position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-block', background: 'rgba(245,158,11,0.2)',
            border: '1px solid rgba(245,158,11,0.4)', borderRadius: 20,
            padding: '5px 18px', fontSize: '0.75rem', fontWeight: 700,
            color: '#fbbf24', marginBottom: 28, letterSpacing: '0.08em', textTransform: 'uppercase',
          }}>
            🇮🇳 Bengaluru, Karnataka — BBMP
          </div>

          <h1 style={{
            fontSize: 'clamp(2.4rem, 5.5vw, 4rem)',
            fontWeight: 900, lineHeight: 1.15,
            marginBottom: 22, letterSpacing: '-0.03em',
            textShadow: '0 2px 20px rgba(0,0,0,0.3)',
          }}>
            {t('home.hero_title')}
          </h1>

          <p style={{
            fontSize: 'clamp(0.95rem, 1.8vw, 1.15rem)',
            color: 'rgba(255,255,255,0.8)', lineHeight: 1.8,
            maxWidth: 580, margin: '0 auto 48px',
            textShadow: '0 1px 8px rgba(0,0,0,0.2)',
          }}>
            {t('home.hero_subtitle')}
          </p>

          {/* Stats */}
          <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap', marginBottom: 48 }}>
            {STATS.map(s => (
              <div key={s.label} className="hover-float" style={{
                background: 'rgba(255,255,255,0.12)', backdropFilter: 'blur(16px)',
                borderRadius: 14, padding: '16px 24px',
                border: '1px solid rgba(255,255,255,0.18)', textAlign: 'center', minWidth: 120,
              }}>
                <div style={{ fontSize: '1.3rem', marginBottom: 4 }}>{s.icon}</div>
                <div style={{ fontWeight: 900, fontSize: '1.5rem', lineHeight: 1 }}>{s.value}</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.6)', textTransform: 'uppercase', letterSpacing: '0.05em', marginTop: 4 }}>{t(s.label)}</div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <button
            onClick={() => router.push('/login')}
            style={{
              padding: '16px 44px', background: 'linear-gradient(135deg,#f59e0b,#fbbf24)',
              color: '#0f172a', border: 'none', borderRadius: 14,
              fontWeight: 900, fontSize: '1rem', cursor: 'pointer',
              boxShadow: '0 8px 28px rgba(245,158,11,0.45)',
              transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)', letterSpacing: '-0.01em',
            }}
            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(-6px)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 12px 36px rgba(245,158,11,0.55)'; }}
            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.transform = 'translateY(0)'; (e.currentTarget as HTMLButtonElement).style.boxShadow = '0 8px 28px rgba(245,158,11,0.45)'; }}
          >
            {t('home.cta_start')} →
          </button>
        </div>
      </main>

      <footer style={{
        textAlign: 'center', padding: '16px 40px',
        color: 'rgba(255,255,255,0.45)', fontSize: '0.78rem',
        borderTop: '1px solid rgba(255,255,255,0.1)',
        position: 'relative', zIndex: 2,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
      }}>
        <Landmark size={14} /> CivicConnect · Bengaluru, Karnataka · {new Date().getFullYear()}
      </footer>
    </div>
  );
}

/* ── Admin Dashboard Component ── */
function AdminDashboard() {
  const [users, setUsers] = useState<any[]>([]);
  const [unverifiedReports, setUnverifiedReports] = useState<any[]>([]);
  const [approvalThreshold, setApprovalThreshold] = useState(5);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [usersRes, reportsRes] = await Promise.all([
        getUsers(),
        getReports()
      ]);
      setUsers(usersRes.data.users);
      
      // Filter reports to only show unverified ones that are not rejected
      const pending = (reportsRes.data.reports || []).filter(
        (r: any) => !r.is_verified && r.status !== 'rejected'
      );
      setUnverifiedReports(pending);
    } catch (err) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveUser = async (id: number) => {
    if (!confirm('Are you sure you want to remove this user for misleading the government?')) return;
    try {
      await deleteUser(id);
      toast.success('User removed successfully.');
      fetchData();
    } catch (err) {
      toast.error('Failed to remove user');
    }
  };

  const handleVerifyReport = async (id: number, isValid: boolean) => {
    try {
      await verifyReport(id, isValid);
      toast.success(isValid ? 'Report approved.' : 'Report rejected.');
      fetchData();
    } catch (err) {
      toast.error('Failed to verify report');
    }
  };

  return (
    <>
      <Navbar />
      <main className="page-container" style={{ padding: '40px 0' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
          <Shield size={32} color="#1a4fa0" /> Admin Dashboard
        </h1>
        <p style={{ color: '#64748b', marginBottom: 30, fontSize: '1.1rem' }}>Manage registered users and maintain platform integrity.</p>

        {loading ? (
          <div style={{ padding: '40px', textAlign: 'center' }}>Loading users...</div>
        ) : (
          <div className="civic-card" style={{ padding: 24, overflowX: 'auto' }}>
            <h2 style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 20, display: 'flex', alignItems: 'center', gap: 8 }}>
              <Users size={20} color="#1a4fa0" /> Registered Users
            </h2>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Name</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Email</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Role</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px 16px', fontWeight: 500 }}>{u.full_name}</td>
                    <td style={{ padding: '16px 16px', color: '#64748b' }}>{u.email}</td>
                    <td style={{ padding: '16px 16px' }}>
                      <span style={{
                        background: u.role === 'admin' ? '#fef08a' : (u.role === 'government' ? '#bfdbfe' : '#dcfce3'),
                        color: u.role === 'admin' ? '#854d0e' : (u.role === 'government' ? '#1e40af' : '#166534'),
                        padding: '4px 10px', borderRadius: 12, fontSize: '0.75rem', fontWeight: 700,
                        textTransform: 'uppercase'
                      }}>
                        {u.role}
                      </span>
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      {u.role !== 'admin' && (
                        <button onClick={() => handleRemoveUser(u.id)} style={{
                          background: '#ef4444', color: 'white', border: 'none', padding: '6px 14px',
                          borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold',
                          transition: 'background 0.2s'
                        }}
                        onMouseEnter={e => e.currentTarget.style.background = '#dc2626'}
                        onMouseLeave={e => e.currentTarget.style.background = '#ef4444'}
                        >
                          Remove User
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
                {users.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>No registered users found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}

        {!loading && (
          <div className="civic-card" style={{ padding: 24, overflowX: 'auto', marginTop: 40 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 style={{ fontSize: '1.2rem', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                <Search size={20} color="#1a4fa0" /> Pending Issue Verifications
                {unverifiedReports.length > 0 && (
                  <span style={{ background: '#ef4444', color: 'white', fontSize: '0.75rem', padding: '2px 8px', borderRadius: 12 }}>
                    {unverifiedReports.length}
                  </span>
                )}
              </h2>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: '#475569', fontWeight: 600 }}>
                <label>Approval Threshold:</label>
                <input
                  type="number"
                  min="1"
                  value={approvalThreshold}
                  onChange={(e) => setApprovalThreshold(parseInt(e.target.value) || 1)}
                  style={{ width: 50, padding: '4px 8px', borderRadius: 6, border: '1px solid #cbd5e1', textAlign: 'center' }}
                />
              </div>
            </div>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
              <thead>
                <tr style={{ background: '#f8fafc', borderBottom: '2px solid #e2e8f0' }}>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Issue</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Description</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Reports</th>
                  <th style={{ padding: '12px 16px', fontWeight: 600, color: '#475569' }}>Action</th>
                </tr>
              </thead>
              <tbody>
                {unverifiedReports.map(r => (
                  <tr key={r.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '16px 16px', fontWeight: 600 }}>
                      <div style={{ color: '#0f172a' }}>{r.title}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2, textTransform: 'capitalize' }}>
                        {r.category.replace('_', ' ')}
                      </div>
                    </td>
                    <td style={{ padding: '16px 16px', color: '#475569', fontSize: '0.9rem', maxWidth: 300 }}>
                      <div style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {r.description}
                      </div>
                      {r.photo_url && (
                        <a href={r.photo_url} target="_blank" rel="noreferrer" style={{ fontSize: '0.75rem', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: 4, marginTop: 4 }}>
                          <Camera size={12} /> View Photo
                        </a>
                      )}
                    </td>
                    <td style={{ padding: '16px 16px', color: '#64748b' }}>
                      <div style={{ fontWeight: 700, color: (r.report_count || 1) >= approvalThreshold ? '#10b981' : '#f59e0b', fontSize: '1.1rem' }}>
                        {r.report_count || 1} / {approvalThreshold}
                      </div>
                      <div style={{ fontSize: '0.75rem' }}>Users</div>
                    </td>
                    <td style={{ padding: '16px 16px' }}>
                      <div style={{ display: 'flex', gap: 8 }}>
                        <button 
                          onClick={() => handleVerifyReport(r.id, true)} 
                          disabled={(r.report_count || 1) < approvalThreshold}
                          title={(r.report_count || 1) < approvalThreshold ? `Requires ${approvalThreshold} reports to approve` : ''}
                          style={{
                            background: (r.report_count || 1) >= approvalThreshold ? '#10b981' : '#94a3b8', 
                            color: 'white', border: 'none', padding: '6px 14px',
                            borderRadius: 6, cursor: (r.report_count || 1) >= approvalThreshold ? 'pointer' : 'not-allowed', 
                            fontSize: '0.8rem', fontWeight: 'bold'
                          }}
                        >
                          Approve
                        </button>
                        <button onClick={() => { if(confirm('Reject this issue as misinformation?')) handleVerifyReport(r.id, false); }} style={{
                          background: '#ef4444', color: 'white', border: 'none', padding: '6px 14px',
                          borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold'
                        }}>
                          Reject
                        </button>
                        <button onClick={() => {
                          // Simulate finding the reporter's phone and sending SMS
                          toast.success(`SMS sent to Citizen with joining link!`);
                          window.open(`/video-call?room=cc-report-${r.id}-${Date.now()}`, '_blank');
                        }} style={{
                          background: '#8b5cf6', color: 'white', border: 'none', padding: '6px 14px',
                          borderRadius: 6, cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold',
                          display: 'flex', alignItems: 'center', gap: 4
                        }}>
                          <Video size={14} /> Call
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {unverifiedReports.length === 0 && (
                  <tr>
                    <td colSpan={4} style={{ padding: 20, textAlign: 'center', color: '#64748b' }}>
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                        <CheckCircle size={16} /> No issues pending verification.
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </main>
    </>
  );
}
