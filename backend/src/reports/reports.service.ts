import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkOrder } from '../work-orders/work-order.entity';
import { User } from '../users/user.entity';
import { TariffsService } from '../tariffs/tariffs.service';

/** Nombre legible del usuario registrado. */
const nombreDe = (usuario?: User | null): string =>
  usuario?.name?.trim() || usuario?.username?.trim() || '';

/** Un mismo formato para pantalla, impresión y exportación. */
export const formatearTecnicos = (orden: WorkOrder): string => {
  const principal = nombreDe(orden.tecnico);
  const segundo = nombreDe(orden.tecnico2) || orden.tecnico2Externo?.trim() || '';
  if (!principal && !segundo) return 'Sin asignar';
  return principal && segundo ? `${principal} / ${segundo}` : principal || segundo;
};

interface Periodo {
  year: number;
  month: number;
}

@Injectable()
export class ReportsService {
  constructor(
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
    private tariffsService: TariffsService,
  ) {}

  private resolvePeriodo(year?: number, month?: number): Periodo {
    const ahora = new Date();
    return {
      year: Number.isFinite(year) ? (year as number) : ahora.getFullYear(),
      month:
        Number.isFinite(month) && (month as number) >= 1 && (month as number) <= 12
          ? (month as number)
          : ahora.getMonth() + 1,
    };
  }

  private periodoDeOrden(orden: WorkOrder): Periodo | null {
    const fecha = String(orden.fechaRecepcion || '');
    const iso = fecha.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (iso) return { year: Number(iso[1]), month: Number(iso[2]) };
    const local = fecha.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})/);
    if (local) return { year: Number(local[3]), month: Number(local[2]) };
    if (orden.createdAt) {
      const creada = new Date(orden.createdAt);
      if (!Number.isNaN(creada.getTime())) {
        return { year: creada.getFullYear(), month: creada.getMonth() + 1 };
      }
    }
    return null;
  }

  private async consultarOrdenes(tecnicoId?: number): Promise<WorkOrder[]> {
    const query = this.workOrderRepo
      .createQueryBuilder('wo')
      .leftJoinAndSelect('wo.tecnico', 'tecnico')
      .leftJoinAndSelect('wo.tecnico2', 'tecnico2')
      .leftJoinAndSelect('wo.material', 'material')
      .where('wo.isActive = :activo', { activo: true })
      .orderBy('wo.fechaRecepcion', 'ASC');
    if (tecnicoId) query.andWhere('wo.tecnicoId = :tecnicoId', { tecnicoId });
    return query.getMany();
  }

  async getMonthlyReport(year?: number, month?: number, tecnicoId?: number) {
    const periodo = this.resolvePeriodo(year, month);
    const tarifa = await this.tariffsService.getView();
    const ordenes = (await this.consultarOrdenes(tecnicoId)).filter((o) => {
      const p = this.periodoDeOrden(o);
      return p?.year === periodo.year && p?.month === periodo.month;
    });

    let totalBs = 0;
    let totalUsd = 0;
    let totalNuevas = 0;
    let totalConStb = 0;
    let totalSoloStb = 0;
    let totalDropM = 0;
    let totalCanalM = 0;
    let totalUtpM = 0;
    let totalTensores = 0;
    let totalGrampas = 0;
    let totalStb = 0;
    let totalCintaAislante = 0;

    const instalaciones = ordenes.map((o, indice) => {
      const bs = Number(o.tarifaBs) || 0;
      const usd = Number(o.tarifaUsd) || 0;
      totalBs += bs;
      totalUsd += usd;
      if (o.tipoEvento === 'INSTALACION_CON_STB') totalConStb++;
      else if (o.tipoEvento === 'ADICION_STB') totalSoloStb++;
      else totalNuevas++;

      const m = o.material;
      if (m) {
        totalDropM += Number(m.cableDrop) || 0;
        totalCanalM += Number(m.cableCanal) || 0;
        totalUtpM += Number(m.cableUtp) || 0;
        totalTensores += Number(m.tensorDrop) || 0;
        totalGrampas += Number(m.grampas) || 0;
        totalStb += Number(m.stbDecodificadores) || 0;
        totalCintaAislante += Number(m.cintaAislante) || 0;
      }

      return {
        nro: indice + 1,
        id: o.id,
        numeroSolicitud: o.numeroSolicitud,
        nombreCliente: o.nombreCliente,
        fecha: o.fechaRecepcion,
        tipoEvento: o.tipoEvento,
        montoBs: bs,
        montoUsd: usd,
        tecnico: formatearTecnicos(o),
        tecnicoPrincipal: nombreDe(o.tecnico),
        tecnico2: nombreDe(o.tecnico2) || o.tecnico2Externo?.trim() || '',
        observaciones: o.observaciones || '',
        materiales: m
          ? {
              cintaAcero: m.cintaAcero,
              anillasGuia: m.anillasGuia,
              adaptadorCajaNap: m.adaptadorCajaNap,
              tensorDrop: m.tensorDrop,
              cableDrop: m.cableDrop,
              cableCanal: m.cableCanal,
              cableUtp: m.cableUtp,
              grampas: m.grampas,
              precintos: m.precintos,
              stbDecodificadores: m.stbDecodificadores,
              rosetaOptica: m.rosetaOptica,
              patchCordScSc: m.patchCordScSc,
              adaptadorAcDc: m.adaptadorAcDc,
              patchCordUtp: m.patchCordUtp,
              terminalSc: m.terminalSc,
            }
          : null,
      };
    });

    return {
      mes: periodo.month,
      anio: periodo.year,
      contratista: 'CODENET FTTH - GESTIÓN Y CONTROL DE REDES',
      tarifas: tarifa,
      resumenEconomico: {
        totalInstalaciones: ordenes.length,
        totalNuevas,
        totalConStb,
        totalSoloStb,
        totalBs: Number(totalBs.toFixed(2)),
        totalUsd: Number(totalUsd.toFixed(2)),
      },
      resumenMateriales: {
        totalDropM: Number(totalDropM.toFixed(2)),
        totalCanalM: Number(totalCanalM.toFixed(2)),
        totalUtpM: Number(totalUtpM.toFixed(2)),
        totalTensores,
        totalGrampas,
        totalStb,
        totalCintaAislante,
      },
      instalaciones,
    };
  }

  async getStatistics(year?: number, month?: number, todosLosMeses = false) {
    const periodo = this.resolvePeriodo(year, month);
    const tarifa = await this.tariffsService.getView();
    const todas = await this.consultarOrdenes();
    const ordenes = todosLosMeses
      ? todas
      : todas.filter((o) => {
          const p = this.periodoDeOrden(o);
          return p?.year === periodo.year && p?.month === periodo.month;
        });

    const porTipo: Record<string, number> = {
      NUEVA_CONEXION: 0,
      INSTALACION_CON_STB: 0,
      ADICION_STB: 0,
      FALLA_RECLAMO: 0,
    };
    const porEstado: Record<string, number> = {
      FINALIZADO: 0,
      EN_PROCESO: 0,
      FUTURA: 0,
    };
    let totalBs = 0;
    let totalUsd = 0;
    let metrosFibra = 0;

    for (const o of ordenes) {
      if (porTipo[o.tipoEvento] !== undefined) porTipo[o.tipoEvento]++;
      if (porEstado[o.estado] !== undefined) porEstado[o.estado]++;
      totalBs += Number(o.tarifaBs) || 0;
      totalUsd += Number(o.tarifaUsd) || 0;
      metrosFibra += Number(o.material?.cableDrop) || 0;
    }

    return {
      mes: periodo.month,
      anio: periodo.year,
      todosLosMeses,
      totalOrdenesHistorico: todas.length,
      kpis: {
        totalOrdenes: ordenes.length,
        totalGananciasBs: Number(totalBs.toFixed(2)),
        totalGananciasUsd: Number(totalUsd.toFixed(2)),
        totalMetrosFibra: Number(metrosFibra.toFixed(2)),
      },
      tipos: Object.entries(porTipo).map(([tipo, cantidad]) => ({ tipo, cantidad })),
      estados: Object.entries(porEstado).map(([estado, cantidad]) => ({ estado, cantidad })),
      tarifas: tarifa,
    };
  }
}
