import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, Like, FindOptionsWhere } from 'typeorm';
import { WorkOrder, EventType, WorkOrderStatus } from './work-order.entity';
import { Material } from '../materials/material.entity';
import { User } from '../users/user.entity';
import { CreateWorkOrderDto, UpdateWorkOrderDto } from './dto/work-order.dto';

@Injectable()
export class WorkOrdersService {
  constructor(
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
    @InjectRepository(Material)
    private materialRepo: Repository<Material>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
  ) {}

  calculatePrices(tipoEvento: string, cantidadStb = 0): { bs: number; usd: number } {
    let bs = 160;
    if (tipoEvento === EventType.INSTALACION_CON_STB || (tipoEvento === EventType.NUEVA_CONEXION && cantidadStb > 0)) {
      bs = 160 + (cantidadStb > 0 ? cantidadStb * 20 : 20); // 160 + 20 Bs por deco
    } else if (tipoEvento === EventType.ADICION_STB) {
      bs = Math.max(60, cantidadStb * 60); // 60 Bs por deco solo
    } else if (tipoEvento === EventType.FALLA_RECLAMO) {
      bs = 50;
    } else {
      bs = 160; // Nueva conexión estándar
    }

    const usd = Number((bs / 12).toFixed(2)); // Tipo de cambio 1$ = 12 Bs
    return { bs, usd };
  }

  async create(dto: CreateWorkOrderDto): Promise<WorkOrder> {
    const existing = await this.workOrderRepo.findOne({
      where: { numSolicitud: dto.numSolicitud },
    });
    if (existing) {
      throw new ConflictException(`Ya existe una Orden de Trabajo con la solicitud N° ${dto.numSolicitud}`);
    }

    let tecnico: User | null = null;
    if (dto.tecnicoId) {
      tecnico = await this.userRepo.findOne({ where: { id: dto.tecnicoId } });
    }

    const prices = this.calculatePrices(dto.tipoEvento, dto.cantidadStb || 0);

    const workOrder = this.workOrderRepo.create({
      ...dto,
      tecnico,
      precioTotalBs: prices.bs,
      precioTotalUsd: prices.usd,
      estadoOt: dto.estadoOt || WorkOrderStatus.HOY,
    });

    const savedOrder = await this.workOrderRepo.save(workOrder);

    // Crear registro inicial de materiales asociado a la OT
    const defaultMaterial = this.materialRepo.create({
      workOrder: savedOrder,
      equiposRouter: 1,
      stbDecodificadores: dto.cantidadStb || 0,
      tensorDrop: 4,
      cableDrop: 90,
      grampas8mm: 10,
    });
    await this.materialRepo.save(defaultMaterial);

    return this.findOne(savedOrder.id);
  }

  async findAll(options: {
    search?: string;
    estadoOt?: string;
    tecnicoId?: number;
    includeDeleted?: boolean;
    page?: number;
    limit?: number;
  }): Promise<{ data: WorkOrder[]; total: number; page: number; limit: number }> {
    const { search, estadoOt, tecnicoId, includeDeleted = false, page = 1, limit = 50 } = options;

    const query = this.workOrderRepo
      .createQueryBuilder('wo')
      .leftJoinAndSelect('wo.tecnico', 'tecnico')
      .leftJoinAndSelect('wo.material', 'material')
      .orderBy('wo.createdAt', 'DESC');

    if (!includeDeleted) {
      query.andWhere('wo.isActive = :isActive', { isActive: true });
    }

    if (estadoOt && estadoOt !== 'TODOS') {
      query.andWhere('wo.estadoOt = :estadoOt', { estadoOt });
    }

    if (tecnicoId) {
      query.andWhere('wo.tecnicoId = :tecnicoId', { tecnicoId });
    }

    if (search && search.trim() !== '') {
      const term = `%${search.trim().toLowerCase()}%`;
      query.andWhere(
        '(LOWER(wo.numSolicitud) LIKE :term OR LOWER(wo.nombreCliente) LIKE :term OR LOWER(wo.cajaNap) LIKE :term OR LOWER(wo.ciudadLocalidad) LIKE :term)',
        { term },
      );
    }

    const [data, total] = await query
      .skip((page - 1) * limit)
      .take(limit)
      .getManyAndCount();

    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<WorkOrder> {
    const order = await this.workOrderRepo.findOne({
      where: { id },
      relations: { tecnico: true, material: true },
    });
    if (!order) {
      throw new NotFoundException(`Orden de trabajo con ID ${id} no encontrada`);
    }
    return order;
  }

  async update(id: number, dto: UpdateWorkOrderDto): Promise<WorkOrder> {
    const order = await this.findOne(id);

    if (dto.tecnicoId !== undefined) {
      const tecnico = await this.userRepo.findOne({ where: { id: dto.tecnicoId } });
      order.tecnico = tecnico;
    }

    if (dto.tipoEvento || dto.cantidadStb !== undefined) {
      const tipo = dto.tipoEvento || order.tipoEvento;
      const stb = dto.cantidadStb !== undefined ? dto.cantidadStb : order.cantidadStb;
      const prices = this.calculatePrices(tipo, stb);
      order.precioTotalBs = prices.bs;
      order.precioTotalUsd = prices.usd;
    }

    Object.assign(order, dto);
    return this.workOrderRepo.save(order);
  }

  // Eliminación lógica (Punto 3 de la rúbrica)
  async softDelete(id: number): Promise<{ message: string; id: number }> {
    const order = await this.findOne(id);
    order.isActive = false;
    await this.workOrderRepo.save(order);
    return {
      message: `Orden de trabajo N° ${order.numSolicitud} eliminada lógicamente con éxito.`,
      id,
    };
  }

  // Restaurar registro eliminado lógicamente
  async restore(id: number): Promise<{ message: string; order: WorkOrder }> {
    const order = await this.workOrderRepo.findOne({
      where: { id },
      relations: { tecnico: true, material: true },
    });
    if (!order) {
      throw new NotFoundException(`Orden con ID ${id} no existe`);
    }
    order.isActive = true;
    const restored = await this.workOrderRepo.save(order);
    return {
      message: `Orden N° ${order.numSolicitud} restaurada con éxito.`,
      order: restored,
    };
  }

  async updateStatus(id: number, status: string): Promise<WorkOrder> {
    const order = await this.findOne(id);
    order.estadoOt = status;
    return this.workOrderRepo.save(order);
  }
}
