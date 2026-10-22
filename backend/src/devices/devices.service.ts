import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Device, DeviceStatus } from './device.entity';
import { User } from '../users/user.entity';
import { WorkOrder } from '../work-orders/work-order.entity';
import { CreateDeviceDto, InstallDeviceDto } from './dto/device.dto';

@Injectable()
export class DevicesService {
  constructor(
    @InjectRepository(Device)
    private deviceRepo: Repository<Device>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
  ) {}

  async create(dto: CreateDeviceDto): Promise<Device> {
    const existing = await this.deviceRepo.findOne({
      where: { numeroSerie: dto.numeroSerie },
    });
    if (existing) {
      throw new ConflictException(`El equipo con número de serie ${dto.numeroSerie} ya está registrado`);
    }

    let tecnico: User | null = null;
    if (dto.tecnicoId) {
      tecnico = await this.userRepo.findOne({ where: { id: dto.tecnicoId } });
    }

    const device = this.deviceRepo.create({
      ...dto,
      tecnico,
      estado: dto.estado || DeviceStatus.ASIGNADO,
    });
    return this.deviceRepo.save(device);
  }

  async findAll(tipoEquipo?: string, estado?: string, tecnicoId?: number): Promise<Device[]> {
    const query = this.deviceRepo
      .createQueryBuilder('dev')
      .leftJoinAndSelect('dev.tecnico', 'tecnico')
      .leftJoinAndSelect('dev.workOrder', 'workOrder')
      .where('dev.isActive = :isActive', { isActive: true })
      .orderBy('dev.createdAt', 'DESC');

    if (tipoEquipo) {
      query.andWhere('dev.tipoEquipo = :tipoEquipo', { tipoEquipo });
    }
    if (estado) {
      query.andWhere('dev.estado = :estado', { estado });
    }
    if (tecnicoId) {
      query.andWhere('dev.tecnicoId = :tecnicoId', { tecnicoId });
    }

    return query.getMany();
  }

  // Flujo Almacén OYM: Activar e instalar equipo Android TV / Router en campo
  async installDevice(dto: InstallDeviceDto): Promise<Device> {
    let device = await this.deviceRepo.findOne({
      where: { numeroSerie: dto.numeroSerie },
      relations: { tecnico: true },
    });

    // Si el equipo aún no estaba en el inventario, se registra dinámicamente
    if (!device) {
      let tecnico: User | null = null;
      if (dto.tecnicoId) {
        tecnico = await this.userRepo.findOne({ where: { id: dto.tecnicoId } });
      }

      device = this.deviceRepo.create({
        numeroSerie: dto.numeroSerie,
        tipoEquipo: 'STB_ANDROID_TV',
        marca: 'ZTE',
        modelo: 'B866V2',
        tecnico,
      });
    }

    // Vincular orden si existe
    const workOrder = await this.workOrderRepo.findOne({
      where: { numSolicitud: dto.numSolicitud },
    });

    device.numSolicitud = dto.numSolicitud;
    device.estado = DeviceStatus.INSTALADO;
    device.fotoFrontal = dto.fotoFrontal || '';
    device.fotoTrasera = dto.fotoTrasera || '';
    device.firmaCliente = dto.firmaCliente || '';
    device.fechaInstalacion = new Date();
    if (workOrder) {
      device.workOrder = workOrder;
    }

    return this.deviceRepo.save(device);
  }

  async softDelete(id: number): Promise<{ message: string; id: number }> {
    const device = await this.deviceRepo.findOne({ where: { id } });
    if (!device) {
      throw new NotFoundException(`Equipo ${id} no encontrado`);
    }
    device.isActive = false;
    await this.deviceRepo.save(device);
    return { message: 'Equipo eliminado lógicamente', id };
  }
}
