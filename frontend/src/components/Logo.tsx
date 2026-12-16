import React from 'react';
import logoFull from '../assets/logo-codenet.png';
import logoIcon from '../assets/logo-codenet-icon.png';

interface LogoProps {
  /** "full": logo completo en el login; "icon": isotipo para Sidebar/Navbar. */
  variante?: 'full' | 'icon';
  /** Ancho en píxeles. Por defecto 190 para full y 38 para icon. */
  tamano?: number;
  className?: string;
}

/** Logotipo real de CodeNet FTTH desde src/assets (sin SVG generado ni archivos externos). */
export const Logo: React.FC<LogoProps> = ({ variante = 'icon', tamano, className = '' }) => {
  const esFull = variante === 'full';
  const ancho = tamano ?? (esFull ? 190 : 38);
  // Proporción real de logo-codenet.png (764 x 580) para reservar altura desde el primer render.
  const alto = esFull ? Math.round(ancho * (580 / 764)) : ancho;

  return (
    <img
      src={esFull ? logoFull : logoIcon}
      alt={esFull ? 'CodeNet FTTH' : 'CODEnet'}
      className={className}
      width={ancho}
      height={alto}
      loading="eager"
      decoding="sync"
      style={{
        width: ancho,
        height: alto,
        objectFit: 'contain',
        display: 'block',
        flexShrink: 0,
      }}
    />
  );
};
