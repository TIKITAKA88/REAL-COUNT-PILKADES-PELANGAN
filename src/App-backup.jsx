import { useEffect, useState } from 'react'
import { supabase } from './supabase'
import Login from './Login'
import {
  LayoutDashboard,
  Users,
  MapPin,
  Settings,
  Menu,
  Bell,
  Search,
  TrendingUp,
  Vote,
  CheckCircle2,
  Clock,
  BarChart3,
  ShieldCheck,
  ChevronRight,
  LogOut,
  X
} from 'lucide-react'

const candidates = [
  { number: 1, name: 'CALON KEPALA DESA 01', votes: 1250, color: '#2563eb' },
  { number: 2, name: 'CALON KEPALA DESA 02', votes: 980, color: '#e59b26' },
  { number: 3, name: 'CALON KEPALA DESA 03', votes: 750, color: '#16a085' }
]

function App() {
  const [activeMenu, setActiveMenu] = useState('Dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [logo, setLogo] = useState(null)

setActiveMenu('Dashboard')
  }

  if (showLogin) {
    return (
      <Login
        onLogin={handleLogin}
        onBack={() => setShowLogin(false)}
      />
    )
  }

  if (authLoading) {
    return (
      <div className="app-shell">
        <div className="page-content">
          Memeriksa sesi pengguna...
        </div>
      </div>
    )
  }

  const menus = role === 'admin'
  ? [
      { name: 'Dashboard', icon: LayoutDashboard },
      { name: 'Data Calon', icon: Users },
      { name: 'Data TPS', icon: MapPin },
      { name: 'Pengaturan', icon: Settings }
    ]
  : [
      { name: 'Dashboard', icon: LayoutDashboard }
    ]

  const handleLogo = (event) => {
    const file = event.target.files?.[0]
    if (file) setLogo(URL.createObjectURL(file))
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? 'sidebar-open' : ''}`}>
        <div className="brand">
          <div className="brand-icon"><Vote size={25} /></div>
          <div>
            <h2>REAL COUNT</h2>
            <span>PILKADES PELANGAN</span>
          </div>
          <button className="mobile-close" onClick={() => setSidebarOpen(false)}>
            <X />
          </button>
        </div>

        <div className="menu-label">MENU UTAMA</div>
        <nav className="navigation">
          {menus.map(({ name, icon: Icon }) => (
            <button
              key={name}
              className={`nav-item ${activeMenu === name ? 'active' : ''}`}
              onClick={() => {
                setActiveMenu(name)
                setSidebarOpen(false)
              }}
            >
              <Icon size={19} />
              <span>{name}</span>
              <ChevronRight size={16} className="nav-arrow" />
            </button>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="security-card">
            <ShieldCheck size={23} />
            <div>
              <strong>Sistem Terintegrasi</strong>
              <span>Monitoring Pilkades</span>
            </div>
          </div>
          <div className="admin-profile">
            <div className="admin-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <span>Pengelola Sistem</span>
            </div>
            <LogOut size={17} />
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div className="sidebar-overlay" onClick={() => setSidebarOpen(false)} />
      )}

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <button className="menu-toggle" onClick={() => setSidebarOpen(true)}>
              <Menu />
            </button>
            <div>
              <div className="breadcrumb">Pilkades / {activeMenu}</div>
              <h2>{activeMenu}</h2>
            </div>
          </div>

          <div className="topbar-right">
          {user ? (
  <button className="view-button" onClick={handleLogout}>
    <LogOut size={16} /> Keluar
  </button>
) : (
  <button
    className="view-button"
    onClick={() => setShowLogin(true)}
  >
    Masuk Admin / Saksi
  </button>
)}
            <div className="system-status">
              <span className="status-dot" /> Sistem Aktif
            </div>
            <button className="notification-button">
              <Bell size={19} />
            </button>
            <div className="top-avatar">A</div>
          </div>
        </header>

        {activeMenu === 'Dashboard' && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <span className="eyebrow">SISTEM INFORMASI PEMILIHAN KEPALA DESA</span>
                <h1>Dashboard Real Count</h1>
                <p>Monitoring hasil perhitungan suara Pilkades Pelangan.</p>
              </div>
              <div className="election-badge">
                <Vote size={18} />
                PILKADES PELANGAN
              </div>
            </div>

            <div className="stats-grid">
              <div className="stat-card">
                <div className="stat-top">
                  <div className="stat-icon teal"><Vote /></div>
                  <span className="stat-label">TOTAL SUARA MASUK</span>
                </div>
                <h2>{totalVotes.toLocaleString('id-ID')}</h2>
                <div className="stat-note"><TrendingUp size={15} /> Data sementara</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <div className="stat-icon blue"><MapPin /></div>
                  <span className="stat-label">TOTAL TPS</span>
                </div>
                <h2>0 <small>/ 0</small></h2>
                <div className="stat-note">Belum ada data TPS</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <div className="stat-icon orange"><Users /></div>
                  <span className="stat-label">JUMLAH CALON</span>
                </div>
                <h2>03</h2>
                <div className="stat-note">Calon kepala desa</div>
              </div>

              <div className="stat-card">
                <div className="stat-top">
                  <div className="stat-icon purple"><CheckCircle2 /></div>
                  <span className="stat-label">STATUS PERHITUNGAN</span>
                </div>
                <h2 className="status-text">Berlangsung</h2>
                <div className="stat-note"><Clock size={15} /> Data sementara</div>
              </div>
            </div>

            <div className="dashboard-grid">
              <div className="panel chart-panel">
                <div className="panel-heading">
                  <div>
                    <span className="panel-kicker">HASIL PEMILIHAN</span>
                    <h3>Perolehan Suara Calon</h3>
                    <p>Grafik batang perolehan suara sementara</p>
                  </div>
                  <div className="chart-icon"><BarChart3 /></div>
                </div>

                <div className="chart-total">
                  <span>Total suara</span>
                  <strong>{totalVotes.toLocaleString('id-ID')}</strong>
                </div>

                <div className="vertical-chart">
                  {candidates.map(candidate => (
                    <div className="bar-column" key={candidate.number}>
                      <strong className="bar-value">
                        {candidate.votes.toLocaleString('id-ID')}
                      </strong>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{
                            height: `${candidate.votes / maxVotes * 100}%`,
                            background: candidate.color
                          }}
                        />
                      </div>
                      <div className="bar-number">{candidate.number}</div>
                      <span className="bar-name">Calon {candidate.number}</span>
                    </div>
                  ))}
                </div>

                <div className="chart-legend">
                  {candidates.map(candidate => (
                    <div key={candidate.number}>
                      <span style={{ background: candidate.color }} />
                      Calon {candidate.number}
                    </div>
                  ))}
                </div>
              </div>

              <div className="panel logo-panel">
                <span className="panel-kicker">IDENTITAS PEMILIHAN</span>
                <h3>Logo Pilkades</h3>
                <div className="logo-display">
                  {logo ? (
                    <img src={logo} alt="Logo Pilkades" />
                  ) : (
                    <div className="default-logo">
                      <Vote size={54} />
                      <strong>PILKADES</strong>
                      <span>DESA PELANGAN</span>
                    </div>
                  )}
                </div>
                <div className="logo-caption">
                  <strong>PEMILIHAN KEPALA DESA</strong>
                  <span>DESA PELANGAN</span>
                </div>
              </div>
            </div>

            <div className="panel candidate-panel">
              <div className="panel-heading">
                <div>
                  <span className="panel-kicker">REKAPITULASI</span>
                  <h3>Hasil Perolehan Suara</h3>
                  <p>Rincian suara setiap calon kepala desa</p>
                </div>
                <button className="view-button" onClick={() => setActiveMenu('Data Calon')}>
                  Lihat data <ChevronRight size={16} />
                </button>
              </div>

              <div className="candidate-list">
                {candidates.map(candidate => (
                  <div className="candidate-row" key={candidate.number}>
                    <div className="candidate-avatar" style={{ background: candidate.color }}>
                      {candidate.number}
                    </div>
                    <div className="candidate-info">
                      <strong>{candidate.name}</strong>
                      <span>Nomor urut {candidate.number}</span>
                    </div>
                    <div className="candidate-result">
                      <strong>{candidate.votes.toLocaleString('id-ID')}</strong>
                      <span>{(candidate.votes / totalVotes * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <footer className="footer">
              REAL COUNT PILKADES PELANGAN
              <span>Sistem Informasi Perhitungan Suara</span>
            </footer>
          </section>
        )}

        {activeMenu === 'Pengaturan' && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <span className="eyebrow">KONFIGURASI APLIKASI</span>
                <h1>Pengaturan Sistem</h1>
                <p>Kelola identitas visual aplikasi Pilkades.</p>
              </div>
            </div>
            <div className="panel settings-panel">
              <h3>Logo Pemilihan</h3>
              <p>Unggah logo resmi Pilkades untuk ditampilkan di tengah dashboard.</p>
              <div className="settings-logo">
                {logo ? <img src={logo} alt="Logo" /> : <Vote size={45} />}
              </div>
              <label className="upload-button">
                Pilih Logo
                <input type="file" accept="image/*" onChange={handleLogo} hidden />
              </label>
              {logo && (
                <button className="remove-button" onClick={() => setLogo(null)}>
                  Hapus logo
                </button>
              )}
            </div>
          </section>
        )}

        {activeMenu === 'Data Calon' && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <span className="eyebrow">MANAJEMEN PEMILIHAN</span>
                <h1>Data Calon Kepala Desa</h1>
                <p>Daftar calon dan hasil suara sementara.</p>
              </div>
            </div>
            <div className="panel candidate-panel">
              {candidates.map(candidate => (
                <div className="candidate-row" key={candidate.number}>
                  <div className="candidate-avatar" style={{ background: candidate.color }}>
                    {candidate.number}
                  </div>
                  <div className="candidate-info">
                    <strong>{candidate.name}</strong>
                    <span>Nomor urut {candidate.number}</span>
                  </div>
                  <div className="candidate-result">
                    <strong>{candidate.votes.toLocaleString('id-ID')}</strong>
                    <span>Suara sementara</span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeMenu === 'Data TPS' && (
          <section className="page-content">
            <div className="welcome-section">
              <div>
                <span className="eyebrow">MANAJEMEN TEMPAT PEMUNGUTAN SUARA</span>
                <h1>Data TPS</h1>
                <p>Monitoring tempat pemungutan dan rekapitulasi suara.</p>
              </div>
            </div>
            <div className="panel empty-panel">
              <MapPin size={42} />
              <h3>Belum ada data TPS</h3>
              <p>Data TPS akan ditampilkan setelah konfigurasi sistem selesai.</p>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}

export default App