import { GState, type jsPDF } from 'jspdf';
import logoCodenet from '../assets/logo-codenet.png';

// Relación de aspecto del recorte del logo (764 x 580 px)
const LOGO_RATIO = 580 / 764;

let cachedLogoDataUrl: string | null = null;

/** Convierte el logo en un data URL para poder incrustarlo en un PDF. */
export const loadLogoDataUrl = async (): Promise<string> => {
  if (cachedLogoDataUrl) return cachedLogoDataUrl;

  const response = await fetch(logoCodenet);
  if (!response.ok) throw new Error('No se pudo cargar el logo CODEnet');

  const blob = await response.blob();
  cachedLogoDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });

  return cachedLogoDataUrl;
};

/**
 * Dibuja el logo CODEnet como marca de agua centrada en todas las páginas del documento jsPDF.
 * Si algo falla, el PDF se genera igual sin marca.
 */
export const addLogoWatermark = async (
  doc: jsPDF,
  options: { width?: number; opacity?: number } = {},
): Promise<void> => {
  const { width = 300, opacity = 0.07 } = options;

  try {
    const dataUrl = await loadLogoDataUrl();
    const totalPages = doc.getNumberOfPages();

    if (typeof doc.GState !== 'function' || typeof doc.setGState !== 'function') return;

    for (let pagina = 1; pagina <= totalPages; pagina++) {
      doc.setPage(pagina);

      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const logoWidth = Math.min(width, pageWidth * 0.6);
      const logoHeight = logoWidth * LOGO_RATIO;
      const x = (pageWidth - logoWidth) / 2;
      const y = (pageHeight - logoHeight) / 2;

      doc.setGState(new GState({ opacity }));
      doc.addImage(dataUrl, 'PNG', x, y, logoWidth, logoHeight, 'logoMarcaCodenet', 'FAST');
      doc.setGState(new GState({ opacity: 1 }));
    }
  } catch (error) {
    // La marca de agua es decorativa: nunca debe impedir la descarga del PDF.
    console.warn('No se pudo añadir la marca de agua CODEnet al PDF:', error);
  }
};
