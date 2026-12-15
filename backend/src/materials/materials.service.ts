import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Material } from './material.entity';
import { WorkOrder } from '../work-orders/work-order.entity';
import { MATERIALES_DEFAULT, UpdateMaterialDto } from './dto/material.dto';
import { UserRole } from '../users/user.entity';

export interface UsuarioMateriales {
  id: number;
  role: UserRole | string;
}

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
      relations: { workOrder: { tecnico: true, tecnico2: true } },
    });
    if (!material) throw new NotFoundException(`Materiales de la OT ${workOrderId} no encontrados`);
    return material;
  }

  async updateByWorkOrder(workOrderId: number, dto: UpdateMaterialDto): Promise<Material> {
    let material = await this.materialRepo.findOne({
      where: { workOrder: { id: workOrderId } },
    });
    if (!material) {
      const orden = await this.workOrderRepo.findOne({ where: { id: workOrderId } });
      if (!orden) throw new NotFoundException(`Orden ${workOrderId} no existe`);
      material = this.materialRepo.create({ workOrder: orden });
    }
    Object.assign(material, dto);
    return this.materialRepo.save(material);
  }

  /** Sumatoria real desde PostgreSQL, respetando rol y filtros de año/mes. */
  async getMonthlySummary(
    usuario: UsuarioMateriales,
    anio?: number,
    mes?: number,
    tecnicoId?: number,
  ) {
    const ahora = new Date();
    const anioActual = anio ?? ahora.getFullYear();
    const mesActual = mes ?? ahora.getMonth() + 1;

    const query = this.workOrderRepo
      .createQueryBuilder('wo')
      .leftJoinAndSelect('wo.material', 'material')
      .leftJoinAndSelect('wo.tecnico', 'tecnico')
      .leftJoinAndSelect('wo.tecnico2', 'tecnico2')
      .where('wo.isActive = :activo', { activo: true });
    if (usuario.role !== UserRole.ADMIN && usuario.role !== UserRole.SUPERVISOR) {
      query.andWhere('wo.tecnicoId = :uid', { uid: usuario.id });
    } else if (tecnicoId) {
      query.andWhere('wo.tecnicoId = :tid', { tid: tecnicoId });
    }
    if (anio) query.andWhere('EXTRACT(YEAR FROM wo.fechaRecepcion) = :anio', { anio });
    if (mes) query.andWhere('EXTRACT(MONTH FROM wo.fechaRecepcion) = :mes', { mes });

    const ordenes = await query.getMany();
    const totales: Record<string, number> = {};
    for (const clave of Object.keys(MATERIALES_DEFAULT)) totales[clave] = 0;

    for (const orden of ordenes) {
      const mat = orden.material;
      if (!mat) continue;
      for (const clave of Object.keys(MATERIALES_DEFAULT)) {
        totales[clave] += Number((mat as unknown as Record<string, number>)[clave]) || 0;
      }
    }
    for (const clave of Object.keys(totales)) {
      totales[clave] = Number(totales[clave].toFixed(2));
    }

    return { anio: anioActual, mes: mesActual, totalOrdenes: ordenes.length, totales };
  }
}
