import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkOrder } from '../work-orders/work-order.entity';

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
  ) {}

  async getMonthlyReport(year?: number, month?: number, tecnicoId?: number) {
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month !== undefined ? month : new Date().getMonth() + 1;

    const query = this.workOrderRepo
      .createQueryBuilder('wo')
      .leftJoinAndSelect('wo.tecnico', 'tecnico')
      .leftJoinAndSelect('wo.material', 'material')
      .where('wo.isActive = :isActive', { isActive: true })
      .orderBy('wo.fechaRecepcion', 'ASC');

    if (tecnicoId) {
      query.andWhere('wo.tecnicoId = :tecnicoId', { tecnicoId });
    }

    const orders = await query.getMany();

    let totalBs = 0;
    let totalUsd = 0;
    let totalNuevas = 0;
    let totalConStb = 0;
    let totalSoloStb = 0;

    let totalDropM = 0;
    let totalTensores = 0;
    let totalGrampas = 0;
    let totalCanalM = 0;
    let totalStb = 0;
    let totalRouters = 0;
    let totalPrecintos = 0;
    let totalEvillas = 0;

    const formattedOrders = orders.map((o, idx) => {
      const bs = Number(o.precioTotalBs) || 0;
      const usd = Number(o.precioTotalUsd) || 0;
      totalBs += bs;
      totalUsd += usd;

      if (o.tipoEvento === 'INSTALACION_CON_STB') {
        totalConStb++;
      } else if (o.tipoEvento === 'ADICION_STB') {
        totalSoloStb++;
      } else {
        totalNuevas++;
      }

      const mat = o.material;
      if (mat) {
        totalDropM += Number(mat.cableDrop) || 0;
        totalTensores += Number(mat.tensorDrop) || 0;
        totalGrampas += Number(mat.grampas8mm) || 0;
        totalCanalM += Number(mat.cableCanal) || 0;
        totalStb += Number(mat.stbDecodificadores) || 0;
        totalRouters += Number(mat.equiposRouter) || 0;
        totalPrecintos += Number(mat.precintos) || 0;
        totalEvillas += Number(mat.evillas) || 0;
      }

      return {
        nro: idx + 1,
        id: o.id,
        numSolicitud: o.numSolicitud,
        nombreCliente: o.nombreCliente,
        fecha: o.fechaRecepcion || o.createdAt.toISOString().split('T')[0],
        tipoEvento: o.tipoEvento,
        montoBs: bs,
        montoUsd: usd,
        tecnico: o.tecnico ? `${o.tecnico.nombre} ${o.tecnico.apellidoPaterno}` : 'Jorge Sillo Paye',
        ayudante: o.ayudante || 'NESTOR',
        observaciones: o.observaciones || '',
        materiales: mat
          ? {
              tensorDrop: mat.tensorDrop,
              cintaAcero: mat.cintaAcero,
              anillasGuia: mat.anillasGuia,
              cableDrop: mat.cableDrop,
              cableCanal: mat.cableCanal,
              equiposRouter: mat.equiposRouter,
              grampas8mm: mat.grampas8mm,
              precintos: mat.precintos,
              evillas: mat.evillas,
              stbDecodificadores: mat.stbDecodificadores,
              conectorC1: mat.conectorC1,
              conectorC2: mat.conectorC2,
              conectorC3: mat.conectorC3,
              cintaAislante: mat.cintaAislante,
            }
          : null,
      };
    });

    return {
      mes: currentMonth,
      anio: currentYear,
      contratista: 'JH7 SRL LPZ - CONTRATISTA ENTEL BOLIVIA',
      resumenEconomico: {
        totalInstalaciones: orders.length,
        totalNuevas,
        totalConStb,
        totalSoloStb,
        totalBs: Number(totalBs.toFixed(2)),
        totalUsd: Number(totalUsd.toFixed(2)),
        tipoCambio: '1 USD = 12 Bs',
      },
      resumenMateriales: {
        totalDropM: Number(totalDropM.toFixed(2)),
        totalCanalM: Number(totalCanalM.toFixed(2)),
        totalTensores,
        totalGrampas,
        totalStb,
        totalRouters,
        totalPrecintos,
        totalEvillas,
      },
      instalaciones: formattedOrders,
    };
  }

  async getStatistics() {
    const orders = await this.workOrderRepo.find({
      where: { isActive: true },
      relations: { tecnico: true, material: true },
    });

    // 1. Tipos de Eventos
    const eventCounts: Record<string, number> = {
      NUEVA_CONEXION: 0,
      INSTALACION_CON_STB: 0,
      ADICION_STB: 0,
      FALLA_RECLAMO: 0,
    };

    let totalGananciasBs = 0;
    let totalGananciasUsd = 0;

    // 2. Consumo de Materiales
    let totalCableDrop = 0;
    let totalTensores = 0;
    let totalGrampas = 0;
    let totalPrecintos = 0;
    let totalEvillas = 0;
    let totalStb = 0;

    // 3. Distribución por estados
    const statusCounts: Record<string, number> = {
      HOY: 0,
      REZAGADA: 0,
      FUTURA: 0,
      COMPLETADA: 0,
      PENDIENTE: 0,
    };

    orders.forEach((o) => {
      totalGananciasBs += Number(o.precioTotalBs) || 0;
      totalGananciasUsd += Number(o.precioTotalUsd) || 0;

      if (eventCounts[o.tipoEvento] !== undefined) {
        eventCounts[o.tipoEvento]++;
      } else {
        eventCounts[o.tipoEvento] = 1;
      }

      if (statusCounts[o.estadoOt] !== undefined) {
        statusCounts[o.estadoOt]++;
      } else {
        statusCounts[o.estadoOt] = 1;
      }

      if (o.material) {
        totalCableDrop += Number(o.material.cableDrop) || 0;
        totalTensores += Number(o.material.tensorDrop) || 0;
        totalGrampas += Number(o.material.grampas8mm) || 0;
        totalPrecintos += Number(o.material.precintos) || 0;
        totalEvillas += Number(o.material.evillas) || 0;
        totalStb += Number(o.material.stbDecodificadores) || 0;
      }
    });

    // Gráficos formateados para el frontend
    return {
      kpis: {
        totalOrdenes: orders.length,
        totalGananciasBs: Number(totalGananciasBs.toFixed(2)),
        totalGananciasUsd: Number(totalGananciasUsd.toFixed(2)),
        totalMetrosFibra: Number(totalCableDrop.toFixed(2)),
      },
      graficoTiposInstalacion: [
        { name: 'Nueva Conexión (160 Bs)', value: eventCounts['NUEVA_CONEXION'] || 0, color: '#326080' },
        { name: 'Instalación + STB (180 Bs)', value: eventCounts['INSTALACION_CON_STB'] || 0, color: '#f58a3a' },
        { name: 'Solo Adición STB (60 Bs)', value: eventCounts['ADICION_STB'] || 0, color: '#805232' },
        { name: 'Falla / Reclamo (50 Bs)', value: eventCounts['FALLA_RECLAMO'] || 0, color: '#B5D2E6' },
      ],
      graficoMateriales: [
        { material: 'Cable Drop (m)', cantidad: Math.round(totalCableDrop), color: '#326080' },
        { material: 'Tensores', cantidad: totalTensores, color: '#f58a3a' },
        { material: 'Grampas 8mm', cantidad: totalGrampas, color: '#B5D2E6' },
        { material: 'Precintos', cantidad: totalPrecintos, color: '#805232' },
        { material: 'Evillas Acero', cantidad: totalEvillas, color: '#64748b' },
        { material: 'Decodificadores STB', cantidad: totalStb, color: '#ec4899' },
      ],
      graficoEstados: Object.entries(statusCounts).map(([status, count]) => ({
        estado: status,
        cantidad: count,
      })),
    };
  }
}
