import { useState } from 'react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    alert(`Iniciando sesión en CodeNet con: ${email}`);
  };

  return (
    <>
      {/* Orbes decorativos animados de fondo */}
      <div className="orb o1"></div>
      <div className="orb o2"></div>


      {/* Tarjeta Principal de Inicio de Sesión */}
      <div className="glass-card">
        <div style={{ textAlign: 'center', marginBottom: '10px' }}>
          <span style={{ fontSize: '10px', letterSpacing: '0.2em', textTransform: 'uppercase', color: '#ffb066', fontWeight: 700 }}>
            ACCESO AL SITEMA DE CODENET
          </span>
          <h1 style={{ fontSize: '2rem', fontWeight: 800, margin: '8px 0' }}>
            CODE<span style={{ color: '#ffb066' }}>NET</span>
          </h1>
          <p style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.9rem' }}>
            Sistema de Gestión para Técnicos
          </p>
        </div>
        <div className="image">
          
        </div>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: '1.2rem' }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.8)' }}>
              CORREO ELECTRÓNICO
            </label>
            <input 
              type="email" 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="tecnico@codenet.bo" 
              className="input-field"
              required
            />
          </div>

          <div>
            <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '6px', color: 'rgba(255,255,255,0.8)' }}>
              CONTRASEÑA
            </label>
            <input 
              type="password" 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••" 
              className="input-field"
              required
            />
          </div>

          <button type="submit" className="btn-submit" style={{ marginTop: '0.5rem' }}>
            Ingresar al Sistema
          </button>
        </form>
      </div>
    </>
  );
}