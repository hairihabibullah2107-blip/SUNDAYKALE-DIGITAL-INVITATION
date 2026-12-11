import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LayoutDashboard, Heart, Palette, LogOut, ChevronDown, Users, MessageCircle } from 'lucide-react';
import Auth from './Auth.jsx';
import { api } from './lib/api.js';

const money = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
function InvitationRows({items,onStatus,onRsvps}) {
 return <div className="table-wrap"><table><thead><tr><th>ACARA / PEMILIK</th><th>JENIS</th><th>TANGGAL</th><th>RSVP</th><th>STATUS</th><th>TAUTAN</th><th>AKSI</th></tr></thead><tbody>
 {items.map(x=><tr key={x.id}><td><b>{x.title}</b><small>{x.owner_name} · {x.owner_email}</small></td><td>{x.event_type}</td><td>{x.event_start_at||'—'}</td><td>{x.rsvp_count||0}</td><td><select className="status-select" value={x.status} onChange={e=>onStatus(x.id,e.target.value)}><option value="draft">Draft</option><option value="review">Review</option><option value="published">Terbit</option><option value="archived">Arsip</option></select></td><td>{x.status==='published'?<Link to={'/i/'+x.slug}>Preview ↗</Link>:'—'}</td><td><button className="quiet-button" onClick={()=>onRsvps(x.id,x.title)}>Lihat RSVP</button></td></tr>)}
 </tbody></table>{!items.length&&<p className="empty-state">Belum ada data.</p>}</div>;
}
export default function AdminPanel(){
 const [user,setUser]=useState(null),[loading,setLoading]=useState(true),[error,setError]=useState(''),[tab,setTab]=useState('Overview'),[overview,setOverview]=useState(null),[invitations,setInvitations]=useState([]),[templates,setTemplates]=useState([]),[rsvps,setRsvps]=useState([]),[selectedInvite,setSelectedInvite]=useState(''),[rsvpLoading,setRsvpLoading]=useState(false);
 async function refresh(){
  setLoading(true);setError('');
  try {
   const profile=await api.me();
   if(!['admin','super_admin'].includes(profile.user?.role)){setUser(null);setError('Akun ini tidak memiliki hak administrator.');return;}
   setUser(profile.user);
   const [stats,orders,designs]=await Promise.all([api.adminOverview(),api.adminInvitations(),api.adminTemplates()]);
   setOverview(stats);setInvitations(orders);setTemplates(designs);
  } catch(e){setUser(null);setError(e.message||'Gagal memuat dashboard.');}
  finally{setLoading(false);}
 }
 useEffect(()=>{refresh();},[]);
 async function status(id,value){try{await api.updateInvitation(id,{status:value});await refresh();}catch(e){setError(e.message);}}
 async function templateStatus(id,value){try{await api.updateTemplate(id,{is_published:value});await refresh();}catch(e){setError(e.message);}}
 async function viewRsvps(id,title){setRsvpLoading(true);setError('');setSelectedInvite(title);setTab('RSVP Tamu');try{setRsvps(await api.adminInvitationRsvps(id));}catch(e){setError(e.message||'Gagal memuat RSVP.');setRsvps([]);}finally{setRsvpLoading(false);}}
 async function logout(){try{await api.logout();}finally{setUser(null);}}
 if(loading)return <div className="auth-page"><p>Memeriksa sesi administrator...</p></div>;
 if(!user)return <><Auth adminOnly/><div className="auth-error-note">{error}</div></>;
 const nav=[['Overview',LayoutDashboard],['Undangan',Heart],['RSVP Tamu',Users],['Template',Palette]];
 return <div className="admin-shell"><aside className="admin-sidebar"><Link to="/" className="brand"><span className="brand-mark">S.</span><span>SUNDAYKALE<small>INVITATION STUDIO</small></span></Link><div className="admin-workspace">WORKSPACE <b>Invitation Studio <ChevronDown size={14}/></b></div><div className="admin-nav-label">MENU UTAMA</div>
 {nav.map(([n,I])=><button key={n} className={tab===n?'admin-link active':'admin-link'} onClick={()=>setTab(n)}><I size={17}/>{n}</button>)}
 <div className="admin-sidebar-bottom"><button className="admin-link" onClick={logout}><LogOut size={17}/>Keluar</button><Link to="/" className="admin-link">Kembali ke website</Link><small>{user.email}</small></div></aside>
 <main className="admin-main"><div className="admin-topbar"><div>WORKSPACE / {tab.toUpperCase()}</div><div className="admin-user"><span>{(user.name||'SA').slice(0,2).toUpperCase()}</span><div>{user.name}<small>{user.role}</small></div></div></div><div className="admin-content">
 <div className="admin-heading"><div><p className="eyebrow">SUNDAYKALE ADMINISTRATION</p><h1>{tab==='Overview'?'Selamat datang kembali.':tab}</h1><p>Data langsung dari database SUNDAYKALE.</p></div><button className="button button-dark" onClick={refresh}>Muat ulang</button></div>
 {error&&<p className="auth-message">{error}</p>}
 {tab==='Overview'&&<><div className="metric-grid">{[['TOTAL UNDANGAN',overview?.invitations?.total??0],['DITERBITKAN',overview?.invitations?.published??0],['DRAFT',overview?.invitations?.drafts??0],['RESPON RSVP',overview?.rsvps??0]].map(([l,v])=><div className="metric-card" key={l}><span>{l}</span><b>{Number(v).toLocaleString('id-ID')}</b><small>Database live</small></div>)}</div><section className="admin-panel"><div className="panel-head"><h3>Aktivitas undangan terbaru</h3><button className="quiet-button" onClick={()=>setTab('Undangan')}>Lihat semua</button></div><InvitationRows items={invitations.slice(0,8)} onStatus={status} onRsvps={viewRsvps}/></section></>}
 {tab==='Undangan'&&<section className="admin-panel full-admin-panel"><div className="panel-head"><h3>Semua undangan customer</h3><span>{invitations.length} data</span></div><InvitationRows items={invitations} onStatus={status} onRsvps={viewRsvps}/></section>}
 {tab==='RSVP Tamu'&&<section className="admin-panel full-admin-panel"><div className="panel-head"><div><h3>Konfirmasi tamu</h3><p>{selectedInvite||'Pilih RSVP dari daftar undangan.'}</p></div><span>{rsvps.length} respon</span></div>{rsvpLoading?<p className="empty-state">Memuat data RSVP...</p>:<div className="table-wrap"><table><thead><tr><th>NAMA TAMU</th><th>KEHADIRAN</th><th>JUMLAH</th><th>UCAPAN & DOA</th><th>WAKTU</th></tr></thead><tbody>{rsvps.map(x=><tr key={x.id}><td><b>{x.guest_name}</b></td><td>{x.attendance==='attending'?'Hadir':x.attendance==='not_attending'?'Tidak hadir':'Belum pasti'}</td><td>{x.guest_count}</td><td>{x.message||'—'}</td><td>{x.submitted_at||'—'}</td></tr>)}</tbody></table>{!rsvps.length&&!rsvpLoading&&<p className="empty-state">Belum ada konfirmasi untuk undangan ini.</p>}</div>}</section>}
 {tab==='Template'&&<section className="admin-panel full-admin-panel"><div className="panel-head"><h3>Katalog template</h3><span>{templates.length} template</span></div><div className="table-wrap"><table><thead><tr><th>NAMA</th><th>JENIS</th><th>HARGA</th><th>STATUS</th></tr></thead><tbody>{templates.map(t=><tr key={t.id}><td><b>{t.name}</b><small>{t.slug}</small></td><td>{t.event_type}</td><td>{money(Number(t.base_price||0))}</td><td><select className="status-select" value={String(!!Number(t.is_published))} onChange={e=>templateStatus(t.id,e.target.value==='true')}><option value="true">Tayang</option><option value="false">Disembunyikan</option></select></td></tr>)}</tbody></table>{!templates.length&&<p className="empty-state">Belum ada template di database.</p>}</div></section>}
 </div></main></div>;
}
