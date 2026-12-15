import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { WorkOrder, WorkOrderStatus } from './work-order.entity';
import { Material } from '../materials/material.entity';
import { MATERIALES_DEFAULT, UpdateMaterialDto } from '../materials/dto/material.dto';
import { User, UserRole } from '../users/user.entity';
import { TariffsService } from '../tariffs/tariffs.service';
import { CreateWorkOrderDto, UpdateWorkOrderDto } from './dto/work-order.dto';

export interface UsuarioSesion {
  id: number;
  role: UserRole | string;
  username?: string;
}

/** ADMIN y SUPERVISOR gestionan todas las órdenes; TECNICO solo las suyas. */
const esGestion = (role: UserRole | string): boolean =>
  role === UserRole.ADMIN || role === UserRole.SUPERVISOR;

export interface FiltrosOrdenes {
  search?: string;
  estado?: string;
  tecnicoId?: number;
  anio?: number;
  mes?: number;
  includeDeleted?: boolean;
  page?: number;
  limit?: number;
}

/** Normaliza DD/MM/YYYY (o ISO) a YYYY-MM-DD para guardar en PostgreSQL. */
export const normalizarFecha = (valor: string): string => {
  const texto = String(valor || '').trim();
  const local = texto.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
  if (local) {
    const dia = local[1].padStart(2, '0');
    const mes = local[2].padStart(2, '0');
    return `${local[3]}-${mes}-${dia}`;
  }
  const iso = texto.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (iso) return `${iso[1]}-${iso[2]}-${iso[3]}`;
  throw new BadRequestException('La fecha de recepción debe tener formato DD/MM/YYYY');
};

@Injectable()
export class WorkOrdersService {
  constructor(
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
    @InjectRepository(Material)
    private materialRepo: Repository<Material>,
    @InjectRepository(User)
    private userRepo: Repository<User>,
    private tariffsService: TariffsService,
  ) {}

  /** Máximo idOt del técnico en el mismo mes/año + 1. */
  async siguienteIdOt(tecnicoId: number, fecha: string): Promise<string> {
    const iso = normalizarFecha(fecha);
    const anio = iso.slice(0, 4);
    const mes = iso.slice(5, 7);
    const ordenes = await this.workOrderRepo.find({
      where: { tecnicoId, isActive: true },
    });
    let maximo = 0;
    for (const orden of ordenes) {
      const fechaOrden = String(orden.fechaRecepcion || '');
      if (fechaOrden.slice(0, 4) === anio && fechaOrden.slice(5, 7) === mes) {
        maximo = Math.max(maximo, Number(orden.idOt) || 0);
      }
    }
    return String(maximo + 1);
  }

  /** Años con órdenes reales, respetando el rol del usuario. */
  async aniosDisponibles(usuario: UsuarioSesion): Promise<number[]> {
    const query = this.workOrderRepo
      .createQueryBuilder('wo')
      .select('EXTRACT(YEAR FROM wo.fechaRecepcion)', 'anio')
      .where('wo.isActive = :activo', { activo: true });
    if (!esGestion(usuario.role)) {
      query.andWhere('wo.tecnicoId = :uid', { uid: usuario.id });
    }
    const filas = await query.getRawMany<{ anio: string | number }>();
    return Array.from(
      new Set(filas.map((fila) => Number(fila.anio)).filter((anio) => Number.isFinite(anio))),
    ).sort((a, b) => b - a);
  }

  private async calcularTarifa(
    tipoEvento: string,
    cantidadStb: number,
    exchangeRate: number,
  ): Promise<{ bs: number; usd: number }> {
    const tarifa = await this.tariffsService.getView();
    return this.tariffsService.calcularPrecios(tarifa, tipoEvento, cantidadStb, exchangeRate);
  }

  async create(dto: CreateWorkOrderDto, usuario: UsuarioSesion): Promise<WorkOrder> {
    const existe = await this.workOrderRepo.findOne({
      where: { numeroSolicitud: dto.numeroSolicitud },
    });
    if (existe) {
      throw new ConflictException(`Ya existe una orden con la solicitud N° ${dto.numeroSolicitud}`);
    }
    if (!dto.nombreCliente?.trim()) {
      throw new BadRequestException('El nombre del cliente es obligatorio');
    }

    const gestiona = esGestion(usuario.role);
    const tecnicoId = gestiona ? dto.tecnicoId : usuario.id;
    if (!tecnicoId) {
      throw new BadRequestException('Debe asignar un técnico responsable');
    }
    const tecnico = await this.userRepo.findOne({ where: { id: tecnicoId } });
    if (!tecnico) throw new NotFoundException('Técnico no encontrado');

    let tecnico2: User | null = null;
    if (dto.tecnico2Id) {
      tecnico2 = await this.userRepo.findOne({ where: { id: dto.tecnico2Id } });
      if (!tecnico2) throw new NotFoundException('Técnico 2 no encontrado');
      if (tecnico2.id === tecnico.id) {
        throw new BadRequestException('Técnico 2 debe ser distinto al técnico responsable');
      }
    }

    const fechaRecepcion = normalizarFecha(dto.fechaRecepcion);
    // El correlativo siempre lo calcula el servidor, nunca el cliente.
    const idOt = await this.siguienteIdOt(tecnicoId, fechaRecepcion);
    const cantidadStb = this.cantidadStbValida(dto.tipoEvento, dto.cantidadStb || 0);
    const exchangeRate = Number(tecnico.exchangeRate) || 6.96;
    const precios = await this.calcularTarifa(dto.tipoEvento, cantidadStb, exchangeRate);

    const orden = this.workOrderRepo.create({
      numeroSolicitud: dto.numeroSolicitud.trim(),
      idOt,
      fechaRecepcion,
      tipoEvento: dto.tipoEvento,
      cantidadStb,
      estado: dto.estado || WorkOrderStatus.FINALIZADO,
      nombreCliente: dto.nombreCliente.trim(),
      telefonoCliente: dto.telefonoCliente || null,
      departamento: dto.departamento || 'La Paz',
      provincia: dto.provincia || null,
      localidad: dto.localidad || null,
      direccion: dto.direccion || null,
      tecnicoId,
      tecnico,
      tecnico2,
      tecnico2Id: tecnico2?.id ?? null,
      tecnico2Externo: dto.tecnico2Externo || null,
      createdByAdmin: gestiona,
      cajaNap: dto.cajaNap || null,
      puertoNap: dto.puertoNap || null,
      nodoOlt: dto.nodoOlt || null,
      equipoMarca: dto.equipoMarca || 'ZTE',
      equipoModelo: dto.equipoModelo || 'F6600P',
      equipoSerie: dto.equipoSerie || null,
      observaciones: dto.observaciones || null,
      tarifaBs: precios.bs,
      tarifaUsd: precios.usd,
      isActive: true,
    });
    const guardada = await this.workOrderRepo.save(orden);

    await this.guardarMateriales(guardada.id, dto.materiales || {}, cantidadStb);
    return this.findOne(guardada.id, usuario);
  }

  private cantidadStbValida(tipoEvento: string, cantidad: number): number {
    return tipoEvento === 'INSTALACION_CON_STB' || tipoEvento === 'ADICION_STB'
      ? Math.max(0, Math.floor(cantidad))
      : 0;
  }

  private async guardarMateriales(
    workOrderId: number,
    datos: UpdateMaterialDto,
    cantidadStb: number,
  ): Promise<Material> {
    let material = await this.materialRepo.findOne({
      where: { workOrder: { id: workOrderId } },
    });
    if (!material) {
      material = this.materialRepo.create({ workOrder: { id: workOrderId } as WorkOrder });
    }
    Object.assign(material, MATERIALES_DEFAULT, datos, {
      stbDecodificadores: datos.stbDecodificadores ?? cantidadStb,
    });
    return this.materialRepo.save(material);
  }

  async findAll(filtros: FiltrosOrdenes, usuario: UsuarioSesion): Promise<{
    data: WorkOrder[];
    total: number;
    page: number;
    limit: number;
  }> {
    const {
      search,
      estado,
      tecnicoId,
      anio,
      mes,
      includeDeleted = false,
      page = 1,
      limit = 100,
    } = filtros;

    const query = this.workOrderRepo
      .createQueryBuilder('wo')
      .leftJoinAndSelect('wo.tecnico', 'tecnico')
      .leftJoinAndSelect('wo.tecnico2', 'tecnico2')
      .leftJoinAndSelect('wo.material', 'material')
      .orderBy('wo.fechaRecepcion', 'DESC')
      .addOrderBy('wo.id', 'DESC');

    if (!esGestion(usuario.role)) {
      query.andWhere('wo.tecnicoId = :usuarioId', { usuarioId: usuario.id });
    } else if (tecnicoId) {
      query.andWhere('wo.tecnicoId = :tecnicoId', { tecnicoId });
    }

    if (!includeDeleted) query.andWhere('wo.isActive = :activo', { activo: true });
    if (estado && estado !== 'TODOS') query.andWhere('wo.estado = :estado', { estado });
    if (anio) query.andWhere('EXTRACT(YEAR FROM wo.fechaRecepcion) = :anio', { anio });
    if (mes) query.andWhere('EXTRACT(MONTH FROM wo.fechaRecepcion) = :mes', { mes });

    if (search?.trim()) {
      query.andWhere(
        '(LOWER(wo.numeroSolicitud) LIKE :term OR LOWER(wo.nombreCliente) LIKE :term)',
        { term: `%${search.trim().toLowerCase()}%` },
      );
    }

    const [data, total] = await query.skip((page - 1) * limit).take(limit).getManyAndCount();

    // Registros antiguos sin numeroSolicitud: se muestra el idOt como respaldo.
    for (const orden of data) {
      if (!orden.numeroSolicitud && orden.idOt) orden.numeroSolicitud = orden.idOt;
    }

    return { data, total, page, limit };
  }

  async findOne(id: number, usuario?: UsuarioSesion): Promise<WorkOrder> {
    const orden = await this.workOrderRepo.findOne({
      where: { id },
      relations: { tecnico: true, tecnico2: true, material: true },
    });
    if (!orden) throw new NotFoundException(`Orden ${id} no encontrada`);
    if (usuario && !esGestion(usuario.role) && orden.tecnicoId !== usuario.id) {
      throw new ForbiddenException('No puede ver órdenes de otros técnicos');
    }
    return orden;
  }

  async update(id: number, dto: UpdateWorkOrderDto, usuario: UsuarioSesion): Promise<WorkOrder> {
    if (usuario.role === UserRole.ADMIN) {
      throw new ForbiddenException('El administrador no puede editar órdenes existentes');
    }
    const orden = await this.findOne(id, usuario);
    const { materiales, ...campos } = dto;
    Object.assign(orden, campos);

    if (dto.tecnico2Id !== undefined) {
      orden.tecnico2 = dto.tecnico2Id
        ? await this.userRepo.findOne({ where: { id: dto.tecnico2Id } })
        : null;
      if (dto.tecnico2Id && !orden.tecnico2) {
        throw new NotFoundException('Técnico 2 no encontrado');
      }
      if (orden.tecnico2 && orden.tecnico2.id === orden.tecnicoId) {
        throw new BadRequestException('Técnico 2 debe ser distinto al técnico responsable');
      }
      orden.tecnico2Id = orden.tecnico2?.id ?? null;
    }
    if (dto.tecnico2Externo !== undefined) {
      orden.tecnico2Externo = dto.tecnico2Externo?.trim() || null;
    }

    if (dto.fechaRecepcion) orden.fechaRecepcion = normalizarFecha(dto.fechaRecepcion);
    if (dto.tipoEvento || dto.cantidadStb !== undefined) {
      orden.cantidadStb = this.cantidadStbValida(
        dto.tipoEvento || orden.tipoEvento,
        dto.cantidadStb ?? orden.cantidadStb,
      );
      const precios = await this.calcularTarifa(
        orden.tipoEvento,
        orden.cantidadStb,
        Number(orden.tecnico?.exchangeRate) || 6.96,
      );
      orden.tarifaBs = precios.bs;
      orden.tarifaUsd = precios.usd;
    }

    const guardada = await this.workOrderRepo.save(orden);
    if (materiales) await this.guardarMateriales(guardada.id, materiales, guardada.cantidadStb);
    return this.findOne(guardada.id, usuario);
  }

  async softDelete(id: number, usuario: UsuarioSesion) {
    const orden = await this.findOne(id, usuario);
    orden.isActive = false;
    await this.workOrderRepo.save(orden);
    return { message: `Orden N° ${orden.numeroSolicitud} eliminada`, id };
  }

  async restore(id: number, usuario: UsuarioSesion) {
    const orden = await this.findOne(id, usuario);
    orden.isActive = true;
    return { message: 'Orden restaurada', order: await this.workOrderRepo.save(orden) };
  }

  async updateStatus(id: number, estado: WorkOrderStatus, usuario: UsuarioSesion) {
    const orden = await this.findOne(id, usuario);
    orden.estado = estado;
    return this.workOrderRepo.save(orden);
  }
}
