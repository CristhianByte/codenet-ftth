import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Material } from './material.entity';
import { WorkOrder } from '../work-orders/work-order.entity';
import { UpdateMaterialDto } from './dto/material.dto';

@Injectable()
export class MaterialsService {
  constructor(
    @InjectRepository(Material)
    private materialRepo: Repository<Material>,
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
  ) {}

  async findByWorkOrder(workOrderId: number): Promise<Material> {
    const material = await this.materialRepo.findOne({
      where: { workOrder: { id: workOrderId } },
      relations: { workOrder: true },
    });
    if (!material) {
      throw new NotFoundException(`Materiales para la OT ${workOrderId} no encontrados`);
    }
    return material;
  }

  async updateByWorkOrder(workOrderId: number, dto: UpdateMaterialDto): Promise<Material> {
    let material = await this.materialRepo.findOne({
      where: { workOrder: { id: workOrderId } },
    });

    if (!material) {
      const workOrder = await this.workOrderRepo.findOne({ where: { id: workOrderId } });
      if (!workOrder) {
        throw new NotFoundException(`Orden de Trabajo ${workOrderId} no existe`);
      }
      material = this.materialRepo.create({ workOrder });
    }

    Object.assign(material, dto);
    return this.materialRepo.save(material);
  }

  // Sumado de materiales del mes (Punto 2 de la solución requerida)
  async getMonthlySummary(year?: number, month?: number) {
    const currentYear = year || new Date().getFullYear();
    const currentMonth = month !== undefined ? month : new Date().getMonth() + 1;

    const materials = await this.materialRepo
      .createQueryBuilder('mat')
      .innerJoinAndSelect('mat.workOrder', 'wo')
      .where('wo.isActive = :isActive', { isActive: true })
      .getMany();

    const summary = {
      year: currentYear,
      month: currentMonth,
      totalOrders: materials.length,
      totales: {
        tensorDrop: 0,
        cintaAcero: 0,
        anillasGuia: 0,
        cableDropMetros: 0,
        cableCanalMetros: 0,
        equiposRouter: 0,
        grampas8mm: 0,
        precintos: 0,
        evillas: 0,
        stbDecodificadores: 0,
        conectorC1: 0,
        conectorC2: 0,
        conectorC3: 0,
        cintaAislante: 0,
        rosetaOptica: 0,
        terminalSc: 0,
        patchCordSc: 0,
        adaptadorAc: 0,
      },
    };

    materials.forEach((m) => {
      summary.totales.tensorDrop += Number(m.tensorDrop) || 0;
      summary.totales.cintaAcero += Number(m.cintaAcero) || 0;
      summary.totales.anillasGuia += Number(m.anillasGuia) || 0;
      summary.totales.cableDropMetros += Number(m.cableDrop) || 0;
      summary.totales.cableCanalMetros += Number(m.cableCanal) || 0;
      summary.totales.equiposRouter += Number(m.equiposRouter) || 0;
      summary.totales.grampas8mm += Number(m.grampas8mm) || 0;
      summary.totales.precintos += Number(m.precintos) || 0;
      summary.totales.evillas += Number(m.evillas) || 0;
      summary.totales.stbDecodificadores += Number(m.stbDecodificadores) || 0;
      summary.totales.conectorC1 += Number(m.conectorC1) || 0;
      summary.totales.conectorC2 += Number(m.conectorC2) || 0;
      summary.totales.conectorC3 += Number(m.conectorC3) || 0;
      summary.totales.cintaAislante += Number(m.cintaAislante) || 0;
      summary.totales.rosetaOptica += Number(m.rosetaOptica) || 0;
      summary.totales.terminalSc += Number(m.terminalSc) || 0;
      summary.totales.patchCordSc += Number(m.patchCordSc) || 0;
      summary.totales.adaptadorAc += Number(m.adaptadorAc) || 0;
    });

    summary.totales.cableDropMetros = Number(summary.totales.cableDropMetros.toFixed(2));
    summary.totales.cableCanalMetros = Number(summary.totales.cableCanalMetros.toFixed(2));

    return summary;
  }
}
