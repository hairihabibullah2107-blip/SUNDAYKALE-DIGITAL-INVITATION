import React, { useEffect, useMemo, useState } from 'react';
import Auth from './Auth.jsx';
import AdminPanel from './AdminPanel.jsx';
import ScrollMotion from './ScrollMotion.jsx';
import { api } from './lib/api.js';
import { Routes, Route, Link, NavLink, useParams, useNavigate } from 'react-router-dom';
import { ArrowRight, ArrowUpRight, ArrowDown, Menu, X, Sparkles, Heart, CalendarDays, MapPin, Music2, Image, MessageCircle, Gift, QrCode, Users, CreditCard, LayoutDashboard, Palette, Check, ChevronDown, Play, Clock3, Copy, ExternalLink, Plus, Search, Download, Eye, Settings, LogOut, Camera, Flower2, PartyPopper, Baby, GraduationCap, Church, Cake, ShieldCheck } from 'lucide-react';

const initialInvites = [
 {id:'SK-2401',slug:'nadia-arkan',title:'Nadia & Arkan',type:'Pernikahan',date:'18 Juli 2027',template:'The Garden Edit',status:'Terbit',guests:128,confirmed:86,color:'rose'},
 {id:'SK-2402',slug:'alya-seventeen',title:'Alya Turns 17',type:'Ulang Tahun',date:'22 Juli 2027',template:'Sunday in Bloom',status:'Draft',guests:64,confirmed:0,color:'sage'},
 {id:'SK-2403',slug:'aqiqah-rayyan',title:'Aqiqah Rayyan',type:'Aqiqah',date:'02 Agustus 2027',template:'Little Moments',status:'Review',guests:92,confirmed:41,color:'sand'}
];
const templates = [
 {id:'garden',name:'The Garden Edit',kind:'Pernikahan',price:'Mulai Rp149.000',tone:'rose',desc:'Romantis, editorial, dan penuh detail botani.'},
 {id:'bloom',name:'Sunday in Bloom',kind:'Ulang Tahun',price:'Mulai Rp99.000',tone:'sage',desc:'Ceria, lembut, dan ekspresif untuk hari spesial.'},
 {id:'modern',name:'Modern Heirloom',kind:'Pernikahan',price:'Mulai Rp179.000',tone:'plum',desc:'Tipografi tegas dengan sentuhan klasik.'},
 {id:'little',name:'Little Moments',kind:'Aqiqah',price:'Mulai Rp99.000',tone:'sand',desc:'Hangat dan manis untuk perayaan keluarga.'},
 {id:'celebrate',name:'The Celebration',kind:'Wisuda',price:'Mulai Rp99.000',tone:'blue',desc:'Minimal, modern, dan penuh pencapaian.'},
 {id:'classic',name:'Sunday Classic',kind:'Khitan',price:'Mulai Rp99.000',tone:'gold',desc:'Rapi, berkelas, dan tak lekang waktu.'}
];
const money = n => new Intl.NumberFormat('id-ID',{style:'currency',currency:'IDR',maximumFractionDigits:0}).format(n);
function useInvites(){const [items,setItems]=useState(()=>{try{return JSON.parse(localStorage.getItem('sk-invites'))||initialInvites}catch{return initialInvites}});useEffect(()=>localStorage.setItem('sk-invites',JSON.stringify(items)),[items]);return [items,setItems]}
function Logo(){return <Link to="/" className="brand"><span className="brand-mark">S.</span><span>SUNDAYKALE<small>MOMENTS, MADE PERSONAL</small></span></Link>}
function Header(){const [open,setOpen]=useState(false);return <header className="header"><div className="container nav-wrap"><Logo/><button className="mobile-toggle" onClick={()=>setOpen(!open)} aria-label="Menu">{open?<X/>:<Menu/>}</button><nav className={open?'nav open':'nav'}><a href="/#templates" onClick={()=>setOpen(false)}>Template</a><a href="/#features" onClick={()=>setOpen(false)}>Fitur</a><a href="/#how" onClick={()=>setOpen(false)}>Cara kerja</a><a href="/#pricing" onClick={()=>setOpen(false)}>Harga</a><Link className="nav-admin" to="/admin">Dashboard</Link><Link className="button button-dark nav-cta" to="/studio">Buat undangan <ArrowUpRight size={15}/></Link></nav></div></header>}
function Footer(){return <footer className="footer"><div className="container footer-main"><div><Logo/><p>Setiap momen punya cerita.<br/>Buat ceritamu terasa lebih personal.</p></div><div><b>Jelajahi</b><a href="/#templates">Template</a><a href="/#features">Fitur</a><Link to="/studio">Buat undangan</Link></div><div><b>Untuk pengelola</b><Link to="/admin">Dashboard admin</Link><a href="mailto:hello@sundaykale.id">Hubungi kami</a></div><div className="footer-note">Made for the moments<br/>that matter most. <span>✳</span></div></div><div className="container footer-bottom"><span>© 2026 SUNDAYKALE Studio</span><span>DESIGNED WITH INTENTION · MADE WITH HEART</span></div></footer>}
function Art({tone='rose',large=false,variant='garden'}){return <div className={`art art-${tone} art-variant-${variant} ${large?'art-large':''}`}><div className="art-sun"/><div className="art-stem stem-one"/><div className="art-stem stem-two"/><div className="art-flower flower-one">✳</div><div className="art-flower flower-two">✳</div><div className="art-copy"><span>THE ART OF</span><strong>celebrating</strong><i>beautifully.</i></div><div className="art-caption">A MOMENT TO REMEMBER · SUNDAYKALE</div></div>}
function Home(){return <><Header/><main><section className="hero"><div className="hero-noise"/><div className="container hero-grid"><div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line"/> DIGITAL INVITATION STUDIO · EST. 2026</div><h1>Make it a day<br/>to <em>remember.</em></h1><p className="hero-lead">Bukan sekadar undangan. Sebuah pengalaman kecil yang membuat momen besarmu terasa lebih dekat.</p><div className="hero-actions"><Link to="/studio" className="button button-dark">Mulai buat undangan <ArrowUpRight size={17}/></Link><a className="text-link" href="#templates"><span className="play-icon"><Play size={12} fill="currentColor"/></span> Jelajahi koleksi</a></div><div className="hero-proof"><div className="avatar-stack"><i>N</i><i>A</i><i>R</i><i>+</i></div><span><b>1.200+</b> momen telah dirayakan</span></div></div><div className="hero-visual"><div className="hero-stamp">A LITTLE<br/>MORE<br/><b>PERSONAL</b></div><div className="hero-card-back"><span>THE WEDDING EDITION</span><b>Nadia<br/><i>&</i> Arkan</b><small>18 · 07 · 2027</small></div><div className="hero-card-front"><Art tone="rose" large/></div><div className="hero-note"><Sparkles size={15}/> Dibuat khusus untuk ceritamu</div></div></div><div className="hero-bottom container"><span>UNDANGAN DIGITAL DENGAN SENTUHAN PERSONAL</span><span>SCROLL TO DISCOVER ↓</span></div></section>
<section className="intro section-pad"><div className="container intro-grid"><p className="eyebrow">01 / A NEW WAY TO INVITE</p><h2>First impressions<br/>are <em>everything.</em></h2><div className="intro-body"><p>Kesan pertama dimulai sebelum hari perayaan tiba. Lewat desain yang dipilih dengan hati dan detail yang terasa dekat, setiap tamu menjadi bagian dari cerita.</p><Link className="under-link" to="/templates">Temukan desainmu <ArrowUpRight size={16}/></Link></div></div></section>
<section className="templates-section section-pad" id="templates"><div className="container"><div className="section-head"><div><p className="eyebrow">02 / THE COLLECTION</p><h2>Find your <em>feeling.</em></h2></div><Link className="under-link" to="/templates">Lihat semua template <ArrowUpRight size={16}/></Link></div><div className="template-grid">{templates.slice(0,3).map((t,i)=><TemplateCard key={t.id} item={t} index={i}/>)}</div></div></section>
<section className="showcase-section section-pad" id="sample-results"><div className="container"><div className="showcase-heading"><div><p className="eyebrow">03 / REAL MOMENT, DIGITAL STORY</p><h2>Lihat seperti apa<br/><em>undangan jadinya.</em></h2></div><p className="section-desc">Bukan hanya desain template. Lihat contoh pengalaman undangan dari cover, detail acara, sampai konfirmasi kehadiran.</p></div><div className="sample-grid"><SampleCard slug="nadia-arkan" kind="PERNIKAHAN" title="Nadia & Arkan" date="18 Juli 2027" image="https://images.unsplash.com/photo-1744804298093-07e5cb188a5f?auto=format&fit=crop&w=1100&q=85" alt="Pasangan pengantin di bawah dekorasi bunga" index="01"/><SampleCard slug="alya-seventeen" kind="ULANG TAHUN" title="Alya Turns 17" date="22 Juli 2027" image="https://images.unsplash.com/photo-1768767289640-6a79085a9895?auto=format&fit=crop&w=1100&q=85" alt="Perayaan ulang tahun dengan keluarga dan dekorasi pesta" index="02"/><SampleCard slug="aqiqah-rayyan" kind="AQIQAH" title="Aqiqah Rayyan" date="02 Agustus 2027" image="https://images.unsplash.com/photo-1765956807683-ad558e88f23d?auto=format&fit=crop&w=1100&q=85" alt="Keluarga menyambut kelahiran bayi" index="03"/></div><div className="showcase-foot"><span>FOTO REFERENSI · CONTOH TAMPILAN UNDANGAN</span><Link className="under-link" to="/templates">Jelajahi semua desain <ArrowUpRight size={16}/></Link></div></div></section><section className="statement"><div className="container statement-inner"><span className="statement-mark">“</span><p>Because your story<br/>deserves more than<br/><em>a simple link.</em></p><span className="statement-side">SUNDAYKALE / PERSONAL INVITATION</span></div></section>
<section className="features-section section-pad" id="features"><div className="container"><div className="section-head"><div><p className="eyebrow">03 / THOUGHTFUL DETAILS</p><h2>Little details.<br/><em>Big feelings.</em></h2></div><p className="section-desc">Semua yang dibutuhkan untuk merayakan momen, dikemas dalam satu pengalaman yang mudah dibagikan.</p></div><div className="feature-grid">{[[Heart,'Cerita personal','Nama, kisah, dan detail acara yang terasa milikmu.'],[CalendarDays,'Countdown acara','Hitung mundur menuju hari yang dinantikan.'],[Image,'Galeri kenangan','Simpan foto dan momen dalam satu tempat.'],[MessageCircle,'RSVP & ucapan','Terima konfirmasi dan pesan hangat dari tamu.'],[MapPin,'Lokasi interaktif','Arahkan tamu ke venue dengan mudah.'],[Gift,'Amplop digital','Pilihan hadiah praktis dan tetap personal.']].map(([Icon,title,desc])=><div className="feature" key={title}><span className="feature-icon"><Icon size={20}/></span><h3>{title}</h3><p>{desc}</p></div>)}</div></div></section>
<section className="how-section section-pad" id="how"><div className="container how-grid"><div><p className="eyebrow">04 / SIMPLE BY DESIGN</p><h2>Your moment.<br/><em>Your way.</em></h2><p className="section-desc">Tiga langkah sederhana untuk membuat undangan yang terasa istimewa.</p><Link to="/studio" className="button button-dark">Coba invitation studio <ArrowRight size={16}/></Link></div><div className="steps">{[['01','Pilih desain','Temukan template yang paling mewakili ceritamu.'],['02','Personalisasi','Isi detail acara, foto, dan pesan untuk tamu.'],['03','Bagikan momen','Terbitkan undangan dan kirim tautannya.']].map(([n,t,d])=><div className="step" key={n}><span>{n}</span><div><h3>{t}</h3><p>{d}</p></div><ArrowUpRight size={18}/></div>)}</div></div></section>
<section className="pricing-section section-pad" id="pricing"><div className="container pricing-inner"><div><p className="eyebrow">05 / MADE FOR YOUR MOMENT</p><h2>Good design.<br/><em>Clear choices.</em></h2><p className="section-desc">Mulai dari undangan sederhana hingga pengalaman perayaan yang lebih lengkap.</p></div><div className="price-card"><span className="price-tag">START YOUR STORY</span><h3>Personal Invitation</h3><div className="price">Rp99.000<small> / mulai dari</small></div><ul><li><Check/> Template premium</li><li><Check/> Detail acara & lokasi</li><li><Check/> RSVP dan ucapan</li><li><Check/> Galeri foto</li></ul><Link to="/studio" className="button button-dark button-full">Pilih paket <ArrowUpRight size={16}/></Link><small className="price-footnote">Harga demo · dapat diatur oleh admin</small></div></div></section>
<section className="closing"><div className="container closing-inner"><p className="eyebrow">THE BEGINNING OF SOMETHING BEAUTIFUL</p><h2>Let's make it<br/><em>memorable.</em></h2><Link to="/studio" className="button button-light">Buat undangan pertamamu <ArrowUpRight size={17}/></Link></div></section></main><Footer/></>}
function TemplateCard({item,index=0}){return <Link to="/studio" className="template-card"><div className="template-art"><Art tone={item.tone} variant={item.id}/><span className="template-number">0{index+1}</span><span className="template-open"><ArrowUpRight/></span></div><div className="template-meta"><div><span>{item.kind}</span><h3>{item.name}</h3></div><b>{item.price}</b></div><p>{item.desc}</p></Link>}
function SampleCard({slug,kind,title,date,image,alt,index}){return <Link to={`/i/${slug}`} className="sample-card"><div className="sample-photo-wrap"><img src={image} alt={alt} loading="lazy"/><span className="sample-index">{index}</span><span className="sample-kind">{kind}</span><div className="sample-photo-shade"/></div><div className="sample-invite-preview"><span className="sample-brand">SUNDAYKALE · INVITATION</span><b>{title}</b><i>{date}</i><span className="sample-open">BUKA CONTOH <ArrowUpRight size={13}/></span></div><span className="sample-card-caption">LIHAT CONTOH UNDANGAN <ArrowUpRight size={14}/></span></Link>}
function Templates(){const [filter,setFilter]=useState('Semua');const [q,setQ]=useState('');const kinds=['Semua','Pernikahan','Ulang Tahun','Aqiqah','Wisuda','Khitan'];const shown=templates.filter(t=>(filter==='Semua'||t.kind===filter)&&(t.name+t.kind).toLowerCase().includes(q.toLowerCase()));return <><Header/><main className="catalog-page"><div className="container"><p className="eyebrow">THE SUNDAYKALE COLLECTION</p><h1>Designed for<br/><em>your kind of day.</em></h1><p className="catalog-lead">Pilih suasana yang paling dekat dengan ceritamu. Setiap template bisa dipersonalisasi.</p><div className="catalog-tools"><div className="filters">{kinds.map(k=><button className={filter===k?'filter active':'filter'} onClick={()=>setFilter(k)} key={k}>{k}</button>)}</div><label className="search-box"><Search size={17}/><input value={q} onChange={e=>setQ(e.target.value)} placeholder="Cari template..."/></label></div><div className="template-grid catalog-grid">{shown.map((t,i)=><TemplateCard item={t} index={i} key={t.id}/>)}</div>{!shown.length&&<p className="empty-state">Template tidak ditemukan. Coba kata kunci lain.</p>}</div></main><Footer/></>}
function Studio(){
 const defaultForm={type:'Pernikahan',title:'Nadia & Arkan',date:'2027-07-18',time:'10:00',venue:'The Garden House, Lombok',host:'Keluarga besar kedua mempelai',message:'Dengan penuh kebahagiaan, kami mengundang Anda untuk hadir dan menjadi bagian dari hari istimewa kami.'};
 const [form,setForm]=useState(()=>{try{return JSON.parse(localStorage.getItem('sk-pending-studio-form'))?.form||defaultForm;}catch{return defaultForm;}});
 const [tone,setTone]=useState(()=>{try{return JSON.parse(localStorage.getItem('sk-pending-studio-form'))?.tone||'rose';}catch{return 'rose';}});
 const [busy,setBusy]=useState(false),[error,setError]=useState('');
 useEffect(()=>{localStorage.removeItem('sk-pending-studio-form');},[]);
 const nav=useNavigate();const set=(k,v)=>setForm(p=>({...p,[k]:v}));
 const eventTypes={'Pernikahan':'wedding','Ulang Tahun':'birthday','Aqiqah':'aqiqah','Khitan':'khitan','Wisuda':'graduation','Acara keluarga':'family'};
 async function save(e){
  e.preventDefault();setBusy(true);setError('');
  try{
   await api.me();
   const base=form.title.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'-').replace(/(^-|-$)/g,'').slice(0,130)||'undangan';
   const slug=base+'-'+Date.now().toString().slice(-6);
   const result=await api.createInvitation({
    title:form.title.trim(),slug,event_type:eventTypes[form.type]||'other',
    event_start_at:form.date?form.date+' '+(form.time||'00:00')+':00':null,
    venue_name:form.venue,content:{host:form.host,message:form.message,time:form.time,color:tone,template:'The Garden Edit',event_type_label:form.type}
   });
   nav('/i/'+result.slug);
  }catch(err){
   if(/login|masuk|sesi/i.test(err.message)||/401/.test(err.message)){
    localStorage.setItem('sk-pending-studio-form',JSON.stringify({form,tone}));
    nav('/login');
   }else setError(err.message||'Undangan belum berhasil disimpan.');
  }finally{setBusy(false);}
 }
 return <><Header/><main className="studio-page"><div className="container"><div className="studio-heading"><div><p className="eyebrow">SUNDAYKALE CREATOR STUDIO</p><h1>Make it <em>yours.</em></h1><p>Isi detail dasar dan lihat konsep undanganmu.</p></div><span className="draft-pill"><span/> Penyimpanan akun</span></div>
 <div className="studio-layout"><form className="editor-panel" onSubmit={save}><div className="editor-top"><span>01 — DETAIL UNDANGAN</span><span>LANGKAH 1 / 3</span></div>
 <label className="field-label">Jenis perayaan<select value={form.type} onChange={e=>set('type',e.target.value)}>{Object.keys(eventTypes).map(x=><option key={x}>{x}</option>)}</select></label>
 <label className="field-label">Nama / judul acara<input required maxLength="180" value={form.title} onChange={e=>set('title',e.target.value)}/></label>
 <div className="field-row"><label className="field-label">Tanggal acara<input type="date" required value={form.date} onChange={e=>set('date',e.target.value)}/></label><label className="field-label">Waktu<input type="time" value={form.time} onChange={e=>set('time',e.target.value)}/></label></div>
 <label className="field-label">Lokasi acara<input maxLength="180" value={form.venue} onChange={e=>set('venue',e.target.value)}/></label>
 <label className="field-label">Nama keluarga / penyelenggara<input maxLength="180" value={form.host} onChange={e=>set('host',e.target.value)}/></label>
 <label className="field-label">Pesan pembuka<textarea rows="3" maxLength="2000" value={form.message} onChange={e=>set('message',e.target.value)}/></label>
 <div className="field-label">Pilih palet warna<div className="swatches">{[['rose','#c98f89'],['sage','#aab7a0'],['plum','#563047'],['sand','#d4b99b']].map(([k,color])=><button type="button" aria-label={k} onClick={()=>setTone(k)} className={tone===k?'swatch selected':'swatch'} style={{'--swatch':color}} key={k}/>)}</div></div>
 {error&&<p className="auth-message" role="alert">{error}</p>}
 <button className="button button-dark button-full" type="submit" disabled={busy}>{busy?'Menyimpan ke akun...':'Simpan draft & lihat undangan'} <ArrowRight size={16}/></button>
 <p className="form-note"><ShieldCheck size={14}/> Draft disimpan ke database akun setelah login. Tamu hanya dapat membuka undangan setelah diterbitkan.</p>
 </form>
 <div className="preview-panel"><div className="preview-top"><span><Eye size={15}/> LIVE PREVIEW</span><span>MOBILE VIEW · 390 PX</span></div><div className="phone-frame"><div className="phone-screen"><div className="phone-topline">SUNDAYKALE INVITATION</div><Art tone={tone} large/><div className="phone-invite-copy"><span>YOU ARE INVITED TO</span><h2>{form.title||'Your beautiful day'}</h2><i>{form.date?new Date(form.date+'T12:00:00').toLocaleDateString('id-ID',{day:'numeric',month:'long',year:'numeric'}):'Date to be announced'}</i><p>{form.message}</p><div className="phone-details"><span><Clock3 size={14}/>{form.time} WITA</span><span><MapPin size={14}/>{form.venue||'Lokasi acara'}</span></div><div className="phone-rsvp">KONFIRMASI KEHADIRAN</div></div></div></div><p className="preview-caption">Pratinjau konsep · detail dapat disunting kembali melalui akun.</p></div></div></div></main><Footer/></>;
}
function BotanicalScene({variant='rose'}){return <div className={`lux-botanical-scene botanical-${variant}`} aria-hidden="true"><i/><i/><i/><i/><i/><i/></div>}
function Invitation(){
 const {slug}=useParams();
 const [items]=useInvites();
 const [remoteInvite,setRemoteInvite]=useState(null);
 const [remoteLoaded,setRemoteLoaded]=useState(false);
 useEffect(()=>{let active=true;setRemoteInvite(null);setRemoteLoaded(false);api.publicInvitation(slug).catch(()=>api.myInvitationBySlug(slug)).then(data=>{if(active)setRemoteInvite({...data,type:data.content?.event_type_label||data.event_type,host:data.content?.host,time:data.content?.time,color:data.content?.color||'rose'});}).catch(()=>{}).finally(()=>{if(active)setRemoteLoaded(true);});return()=>{active=false};},[slug]);
 const invite=remoteInvite||items.find(x=>x.slug===slug)||initialInvites.find(x=>x.slug===slug);
 const [opened,setOpened]=useState(false);
 const [name,setName]=useState('');
 const [attendance,setAttendance]=useState('Hadir');
 const [guestCount,setGuestCount]=useState('1');
 const [wish,setWish]=useState('');
 const [sent,setSent]=useState(false);
 const [rsvpError,setRsvpError]=useState('');
 const [copied,setCopied]=useState(false);
 const tone=invite?.color||'rose';
 const rawDate=invite?.event_start_at||invite?.date||'';
 const eventDate=rawDate.match(/^\\d{4}-\\d{2}-\\d{2}/)?new Date(rawDate.slice(0,10)+'T12:00:00'):new Date(rawDate);
 const validDate=invite&&Number.isFinite(eventDate.getTime());
 const dateLabel=validDate?eventDate.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'}):(invite?.date||'Tanggal acara');
 const venue=invite?.venue||invite?.venue_name||'Lokasi acara akan diinformasikan';
 const host=invite?.host||'Keluarga besar';
 const mapUrl=invite?.maps_url||'';
 const [countdown,setCountdown]=useState(null);
 useEffect(()=>{
   if(!validDate)return;
   const tick=()=>{const diff=Math.max(0,eventDate.getTime()-Date.now());setCountdown({days:Math.floor(diff/86400000),hours:Math.floor(diff%86400000/3600000),minutes:Math.floor(diff%3600000/60000),seconds:Math.floor(diff%60000/1000)});};
   tick();const timer=setInterval(tick,1000);return()=>clearInterval(timer);
 },[invite?.slug,rawDate]);
 if(!invite&&!remoteLoaded)return <div className="not-found"><h1>Memuat undangan...</h1></div>;
 if(!invite)return <div className="not-found"><h1>Undangan tidak ditemukan.</h1><Link to="/">Kembali ke SUNDAYKALE</Link></div>;
 async function rsvp(e){
   e.preventDefault();setRsvpError('');
   try{
    if(remoteInvite){
     const values={'Hadir':'attending','Belum dapat hadir':'not_attending'};
     await api.submitRsvp(slug,{guest_name:name,attendance:values[attendance]||'undecided',guest_count:Number(guestCount),message:wish});
    }else{
     const old=JSON.parse(localStorage.getItem('sk-rsvp')||'[]');
     localStorage.setItem('sk-rsvp',JSON.stringify([{slug,name,attendance,guestCount:Number(guestCount),wish,at:new Date().toISOString()},...old]));
    }
    setSent(true);
   }catch(err){setRsvpError(err.message||'Konfirmasi belum berhasil dikirim.');}
 }
 async function copyLink(){try{await navigator.clipboard.writeText(window.location.href);setCopied(true);}catch{setCopied(false);}}
 const eventKind=invite.type||invite.event_type||'Perayaan';
 const coverImage=/(ulang|birthday)/i.test(eventKind)?'https://images.unsplash.com/photo-1768767289640-6a79085a9895?auto=format&fit=crop&w=1600&q=90':/aqiqah/i.test(eventKind)?'https://images.unsplash.com/photo-1765956807683-ad558e88f23d?auto=format&fit=crop&w=1600&q=90':'https://images.unsplash.com/photo-1744804298093-07e5cb188a5f?auto=format&fit=crop&w=1600&q=90';
 return <main className={`lux-invitation lux-cinematic lux-watercolor tone-${tone} ${opened ? "invitation-opened" : ""}`}>
  <div className={`lux-cover lux-cover-photo ${opened ? "lux-cover-opened" : ""}`} style={{'--cover-image':`url("${coverImage}")`}}>
   <div className="lux-cover-photo-shade"/><div className="lux-cinematic-rays" aria-hidden="true"/><div className="lux-petal-field" aria-hidden="true"><i/><i/><i/><i/><i/><i/><i/><i/></div>
   <div className="lux-cover-frame"/><div className="watercolor-venue" aria-hidden="true">
    <svg viewBox="0 0 760 470" role="presentation">
     <defs><linearGradient id="wc-wash" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#dce8ee" stopOpacity=".05"/><stop offset=".55" stopColor="#c8dce6" stopOpacity=".56"/><stop offset="1" stopColor="#e8e4d9" stopOpacity=".12"/></linearGradient><filter id="wc-soft"><feGaussianBlur stdDeviation="7"/></filter></defs>
     <path d="M50 160 Q110 15 250 76 T520 60 Q690 28 720 170 L690 330 Q550 390 390 350 T80 345Z" fill="url(#wc-wash)" opacity=".75" filter="url(#wc-soft)"/>
     <g fill="#879b63" opacity=".75"><path d="M92 275Q70 190 105 90Q137 190 116 276Z"/><path d="M135 270Q120 165 160 70Q188 175 154 278Z"/><path d="M590 275Q570 175 610 65Q642 175 620 278Z"/><path d="M640 276Q625 180 665 105Q690 190 666 276Z"/></g>
     <g fill="#aab98c" opacity=".7"><circle cx="82" cy="250" r="33"/><circle cx="145" cy="245" r="28"/><circle cx="610" cy="245" r="34"/><circle cx="678" cy="250" r="29"/><circle cx="210" cy="282" r="25"/><circle cx="548" cy="280" r="28"/></g>
     <g stroke="#c2a77d" strokeWidth="4" fill="none" opacity=".82"><path d="M268 276V160Q380 20 492 160V276"/><path d="M285 276V164Q380 54 475 164V276"/><path d="M250 160Q380 0 510 160"/><path d="M250 160H510"/><path d="M267 276H493"/></g>
     <g fill="#e9e5dc" stroke="#c7b48f" strokeWidth="2"><path d="M333 278V177Q380 125 427 177V278Z"/><path d="M322 178Q380 112 438 178"/><path d="M315 278H445"/></g>
     <g stroke="#b9a17e" strokeWidth="3" fill="none" opacity=".82"><path d="M210 310h38v-48h-38zM202 262h54M218 310v18m22-18v18"/><path d="M512 310h38v-48h-38zM504 262h54M520 310v18m22-18v18"/><path d="M150 345h45m-40-10v20m30-20v20M565 345h45m-40-10v20m30-20v20"/></g>
     <g fill="#d6c7a7" opacity=".8"><circle cx="260" cy="320" r="4"/><circle cx="500" cy="320" r="4"/><circle cx="380" cy="302" r="5"/></g>
     <path d="M120 350Q380 325 640 350" fill="none" stroke="#c7b48f" strokeWidth="2" opacity=".55"/>
    </svg></div>
   <div className="lux-brandline"><span>SUNDAYKALE</span><span>AN INVITATION · {eventKind.toUpperCase()}</span></div>
   <div className="lux-cover-main">
    <span className="lux-kicker">TOGETHER WITH OUR FAMILIES</span>
    <div className="lux-monogram">✳</div>
    <p className="lux-cover-intro">JOYFULLY INVITE YOU TO CELEBRATE</p>
    <h1>{invite.title}</h1>
    <div className="lux-cover-rule"><i/></div>
    <p className="lux-date">{dateLabel}</p>
    <button className="lux-open-button" onClick={()=>{setOpened(true);window.setTimeout(()=>document.querySelector(".lux-story")?.scrollIntoView({behavior:"smooth",block:"start"}),180);}}>{opened?'INVITATION OPENED':'OPEN THE INVITATION'} <ArrowDown size={15}/></button>
   </div>
   <div className="lux-cover-footer"><span>{host}</span><span>MADE WITH LOVE · SK STUDIO</span></div>
  </div>
  {opened&&<div className="lux-story">
   <section className="lux-welcome"><BotanicalScene variant="rose"/>
    <span className="lux-kicker">A NOTE FROM THE HOST</span>
    <div className="lux-ornament">❧</div>
    <h2>Merupakan suatu kehormatan dan kebahagiaan bagi kami untuk berbagi hari istimewa ini bersama Anda.</h2>
    <p>Dengan penuh rasa syukur, kami mengundang Anda untuk hadir, merayakan, dan menjadi bagian dari momen yang akan selalu kami kenang.</p>
    <span className="lux-signature">{host}</span>
   </section>
   <section className="lux-count-section"><BotanicalScene variant="champagne"/>
    <span className="lux-kicker">SAVE THE DATE</span><h2>Counting the moments</h2>
    {countdown?<div className="lux-countdown">{[['HARI',countdown.days],['JAM',countdown.hours],['MENIT',countdown.minutes],['DETIK',countdown.seconds]].map(([label,value])=><div key={label}><b>{String(value).padStart(2,'0')}</b><span>{label}</span></div>)}</div>:<p className="lux-date">{dateLabel}</p>}
   </section>
   <section className="lux-event-section"><BotanicalScene variant="ivory"/>
    <span className="lux-kicker">THE CELEBRATION</span><h2>Join us for the day</h2>
    <div className="lux-event-card"><div className="lux-event-index">01 / THE EVENT</div><h3>{invite.title}</h3><div className="lux-event-detail"><CalendarDays/><span>{dateLabel}</span></div><div className="lux-event-detail"><Clock3/><span>{invite.time||'Waktu acara menyusul'}</span></div><div className="lux-event-detail"><MapPin/><span>{venue}</span></div>{mapUrl&&<a className="lux-map-link" href={mapUrl} target="_blank" rel="noreferrer">DIRECTIONS & LOCATION <ArrowUpRight size={14}/></a>}</div>
   </section>
   <section className="lux-gallery-section"><BotanicalScene variant="sage"/><span className="lux-kicker">THE MOMENTS</span><h2>Little pieces of our story</h2><div className="lux-gallery"><div className="lux-gallery-tile tile-one"><img src="https://images.unsplash.com/photo-1744804298093-07e5cb188a5f?auto=format&fit=crop&w=1000&q=85" alt="Momen pasangan pengantin" loading="lazy"/><span>01</span><b>A moment<br/>to cherish</b></div><div className="lux-gallery-tile tile-two"><img src="https://images.unsplash.com/photo-1768767289640-6a79085a9895?auto=format&fit=crop&w=700&q=85" alt="Momen perayaan keluarga" loading="lazy"/><span>02</span><b>Made of<br/>memories</b></div><div className="lux-gallery-tile tile-three"><img src="https://images.unsplash.com/photo-1765956807683-ad558e88f23d?auto=format&fit=crop&w=700&q=85" alt="Keluarga bersama bayi" loading="lazy"/><span>03</span><b>With all<br/>our hearts</b></div></div><p className="lux-gallery-note">Foto di atas merupakan foto contoh. Galeri personal mengikuti foto yang disediakan pemilik acara.</p></section>
   <section className="lux-rsvp-section"><BotanicalScene variant="rose"/><span className="lux-kicker">KINDLY RESPOND</span><h2>Will you join us?</h2><p>Mohon konfirmasi kehadiran Anda melalui formulir berikut.</p>{rsvpError&&<p className="auth-message" role="alert">{rsvpError}</p>}{sent?<div className="lux-success"><Check/>Terima kasih, konfirmasi Anda telah diterima.</div>:<form className="lux-rsvp-form" onSubmit={rsvp}><label>Nama lengkap<input required value={name} onChange={e=>setName(e.target.value)} placeholder="Tuliskan nama Anda"/></label><label>Konfirmasi kehadiran<select value={attendance} onChange={e=>setAttendance(e.target.value)}><option>Hadir</option><option>Belum dapat hadir</option></select></label><label>Jumlah tamu<select value={guestCount} onChange={e=>setGuestCount(e.target.value)}><option value="1">1 orang</option><option value="2">2 orang</option><option value="3">3 orang</option><option value="4">4 orang</option></select></label><label>Ucapan & doa<textarea rows="3" value={wish} onChange={e=>setWish(e.target.value)} placeholder="Tulis pesan terbaik Anda..."/></label><button className="lux-submit">KIRIM KONFIRMASI <ArrowRight size={15}/></button></form>}</section>
   <section className="lux-closing"><BotanicalScene variant="champagne"/><div className="lux-ornament">✳</div><h2>We look forward<br/>to seeing you.</h2><p>Terima kasih telah menjadi bagian dari cerita kami.</p><button onClick={copyLink} className="lux-share">{copied?'LINK COPIED':'SHARE THIS INVITATION'} <Copy size={14}/></button><span className="lux-signature">{invite.title}</span></section>
   <footer className="lux-footer">CRAFTED WITH CARE BY <b>SUNDAYKALE</b><span>© 2026 · ALL RIGHTS RESERVED</span></footer>
  </div>}
 </main>
}
function Admin(){const [items,setItems]=useInvites();const [tab,setTab]=useState('Overview');const [query,setQuery]=useState('');const filtered=items.filter(x=>(x.title+x.type+x.status).toLowerCase().includes(query.toLowerCase()));const rsvps=JSON.parse(localStorage.getItem('sk-rsvp')||'[]');function status(id,value){setItems(p=>p.map(x=>x.id===id?{...x,status:value}:x))}return <div className="admin-shell"><aside className="admin-sidebar"><Logo/><div className="admin-workspace">WORKSPACE <b>Invitation Studio <ChevronDown size={14}/></b></div><div className="admin-nav-label">MENU UTAMA</div>{[['Overview',LayoutDashboard],['Pesanan',CreditCard],['Undangan aktif',Heart],['Daftar tamu',Users],['Template',Palette],['Pembayaran',CreditCard],['Insight & laporan',Sparkles]].map(([n,I])=><button key={n} className={tab===n?'admin-link active':'admin-link'} onClick={()=>setTab(n)}><I size={17}/>{n}</button>)}<div className="admin-sidebar-bottom"><button className="admin-link"><Settings size={17}/>Pengaturan</button><Link to="/" className="admin-link"><LogOut size={17}/>Kembali ke website</Link><small>© 2026 SUNDAYKALE STUDIO</small></div></aside><main className="admin-main"><div className="admin-topbar"><div><span>WORKSPACE /</span> {tab.toUpperCase()}</div><div className="admin-user"><span>SA</span><div>Studio Admin<small>Administrator</small></div></div></div><div className="admin-content"><div className="admin-heading"><div><p className="eyebrow">FRIDAY, 11 DECEMBER 2026</p><h1>{tab==='Overview'?'Selamat datang kembali.':tab}</h1><p>Berikut ringkasan aktivitas SUNDAYKALE hari ini.</p></div><Link to="/studio" className="button button-dark"><Plus size={16}/> Buat undangan</Link></div>{tab==='Overview'?<><div className="metric-grid">{[['TOTAL UNDANGAN',items.length,'semua proyek'],['PESANAN AKTIF',items.filter(x=>x.status!=='Terbit').length,'perlu perhatian'],['KONFIRMASI TAMU',items.reduce((a,x)=>a+(x.confirmed||0),0),'dari data demo'],['RESPON RSVP',rsvps.length,'tersimpan lokal']].map(([l,v,s])=><div className="metric-card"><span>{l}</span><b>{v.toLocaleString('id-ID')}</b><small>↗ {s}</small></div>)}</div><div className="admin-panels"><section className="admin-panel"><div className="panel-head"><div><h3>Undangan terbaru</h3><p>Kelola dan pantau proyek undangan.</p></div><button className="quiet-button" onClick={()=>setTab('Undangan aktif')}>Lihat semua <ArrowUpRight size={15}/></button></div><div className="table-wrap"><table><thead><tr><th>NAMA ACARA</th><th>TEMPLATE</th><th>STATUS</th><th>TANGGAL</th></tr></thead><tbody>{items.slice(0,5).map(x=><tr><td><b>{x.title}</b><small>{x.id}</small></td><td>{x.template}</td><td><span className={'status status-'+x.status.toLowerCase()}>{x.status}</span></td><td>{x.date}</td></tr>)}</tbody></table></div></section><section className="admin-panel checkin-panel"><span className="eyebrow">ON THE DAY</span><QrCode size={30}/><h3>Guest check-in</h3><p>Siapkan daftar tamu dan pindai QR untuk mencatat kehadiran di lokasi acara.</p><button className="button button-light" onClick={()=>setTab('Daftar tamu')}>Kelola daftar tamu <ArrowRight size={15}/></button><small>QR scanner memerlukan integrasi backend.</small></section></div></>:<section className="admin-panel full-admin-panel"><div className="panel-head"><div><h3>{tab}</h3><p>Data demo tersimpan di browser ini.</p></div><label className="search-box"><Search size={16}/><input placeholder="Cari data..." value={query} onChange={e=>setQuery(e.target.value)}/></label></div>{tab==='Undangan aktif'||tab==='Pesanan'?<div className="table-wrap"><table><thead><tr><th>NAMA ACARA</th><th>JENIS</th><th>STATUS</th><th>TANGGAL</th><th>AKSI</th></tr></thead><tbody>{filtered.map(x=><tr><td><b>{x.title}</b><small>{x.id}</small></td><td>{x.type}</td><td><select className="status-select" value={x.status} onChange={e=>status(x.id,e.target.value)}><option>Draft</option><option>Review</option><option>Terbit</option></select></td><td>{x.date}</td><td><Link to={'/i/'+x.slug}>Preview ↗</Link></td></tr>)}</tbody></table></div>:tab==='Daftar tamu'?<div className="table-wrap"><table><thead><tr><th>NAMA TAMU</th><th>UNDANGAN</th><th>KEHADIRAN</th><th>UCAPAN</th></tr></thead><tbody>{rsvps.map((x,i)=><tr><td>{x.name}</td><td>{x.slug}</td><td>{x.attendance}</td><td>{x.wish||'—'}</td></tr>)}</tbody></table>{!rsvps.length&&<p className="empty-state">Belum ada RSVP tersimpan.</p>}</div>:<div className="placeholder-admin"><Sparkles/><h3>{tab} studio</h3><p>Modul ini sudah disiapkan dalam struktur produk. Integrasi data, pembayaran, dan manajemen template akan diaktifkan pada tahap backend.</p></div>}</section>}</div></main></div>}
function NotFound(){return <div className="not-found"><h1>Halaman tidak ditemukan.</h1><Link to="/">Kembali ke beranda <ArrowRight/></Link></div>}
export default function App(){return <><ScrollMotion/><Routes><Route path="/" element={<Home/>}/><Route path="/templates" element={<Templates/>}/><Route path="/studio" element={<Studio/>}/><Route path="/i/:slug" element={<Invitation/>}/><Route path="/login" element={<Auth/>}/><Route path="/admin-login" element={<Auth adminOnly/>}/><Route path="/admin" element={<AdminPanel/>}/><Route path="*" element={<NotFound/>}/></Routes></>}
