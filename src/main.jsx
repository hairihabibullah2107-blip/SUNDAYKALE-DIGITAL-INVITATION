import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.jsx';
import './styles.css';

class AppErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidCatch(error, info) {
    console.error('SUNDAYKALE application render error:', error, info);
  }
  render() {
    if (this.state.error) {
      return <main style={{minHeight:'100vh',display:'grid',placeItems:'center',padding:'32px',background:'#f8f8f6',color:'#252b27',fontFamily:'Arial,sans-serif'}}>
        <section style={{maxWidth:640,width:'100%',padding:28,background:'#fff',border:'1px solid #e4e7e3',boxShadow:'0 12px 40px #0000000b'}}>
          <p style={{letterSpacing:'.16em',fontSize:11,color:'#718071'}}>SUNDAYKALE · DIAGNOSTIK</p>
          <h1 style={{fontSize:26,fontWeight:500}}>Aplikasi mengalami kendala saat dibuka.</h1>
          <p style={{lineHeight:1.6}}>Pesan kesalahan untuk pemeriksaan:</p>
          <pre style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere',padding:16,background:'#f3f5f2',fontSize:13}}>{String(this.state.error?.stack || this.state.error)}</pre>
          <button onClick={()=>window.location.reload()} style={{padding:'12px 18px',background:'#26372d',color:'#fff',border:0,cursor:'pointer'}}>Muat ulang halaman</button>
        </section>
      </main>;
    }
    return this.props.children;
  }
}

createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <BrowserRouter basename={import.meta.env.BASE_URL}>
        <App />
      </BrowserRouter>
    </AppErrorBoundary>
  </React.StrictMode>
);
