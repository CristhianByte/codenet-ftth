import { Injectable, OnApplicationBootstrap, Logger } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User, UserRole } from '../users/user.entity';
import { WorkOrder, EventType, WorkOrderStatus } from '../work-orders/work-order.entity';
import { Material } from '../materials/material.entity';
import { Device, DeviceType, DeviceStatus } from '../devices/device.entity';
import { AccessLog, AccessEventType } from '../logs/access-log.entity';

@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly logger = new Logger(SeedService.name);

  constructor(
    @InjectRepository(User)
    private userRepo: Repository<User>,
    @InjectRepository(WorkOrder)
    private workOrderRepo: Repository<WorkOrder>,
    @InjectRepository(Material)
    private materialRepo: Repository<Material>,
    @InjectRepository(Device)
    private deviceRepo: Repository<Device>,
    @InjectRepository(AccessLog)
    private accessLogRepo: Repository<AccessLog>,
  ) {}

  async onApplicationBootstrap() {
    await this.seedUsers();
    await this.seedWorkOrdersAndMaterials();
    await this.seedDevices();
    await this.seedInitialLogs();
  }

  private async seedUsers() {
    const count = await this.userRepo.count();
    if (count > 0) return;

    this.logger.log('🌱 Inicializando usuarios predeterminados...');

    const defaultUsers = [
      {
        nombre: 'Administrador',
        apellidoPaterno: 'Sistema',
        apellidoMaterno: 'CodeNet',
        username: 'admin',
        correo: 'admin@codenet.bo',
        telefono: '70000001',
        password: await bcrypt.hash('Admin123*', 10),
        role: UserRole.ADMIN,
      },
      {
        nombre: 'Supervisor',
        apellidoPaterno: 'Operaciones',
        apellidoMaterno: 'Entel',
        username: 'supervisor',
        correo: 'supervisor@jh7.bo',
        telefono: '70000002',
        password: await bcrypt.hash('Super123*', 10),
        role: UserRole.SUPERVISOR,
      },
      {
        nombre: 'Jorge',
        apellidoPaterno: 'Sillo',
        apellidoMaterno: 'Paye',
        username: 'jorge.paye',
        correo: 'jorge.paye@jh7.bo',
        telefono: '71234567',
        password: await bcrypt.hash('Jorge123*', 10),
        role: UserRole.TECNICO,
      },
      {
        nombre: 'Cristhian Ernesto',
        apellidoPaterno: 'Paye',
        apellidoMaterno: 'Luna',
        username: 'cristhian.paye',
        correo: 'cristhian.paye@jh7.bo',
        telefono: '72345678',
        password: await bcrypt.hash('Cris123*', 10),
        role: UserRole.TECNICO,
      },
      {
        nombre: 'Nestor',
        apellidoPaterno: 'Mamani',
        apellidoMaterno: 'Condori',
        username: 'nestor.tecnico',
        correo: 'nestor.mamani@jh7.bo',
        telefono: '73456789',
        password: await bcrypt.hash('Nestor123*', 10),
        role: UserRole.TECNICO,
      },
    ];

    for (const u of defaultUsers) {
      const user = this.userRepo.create(u);
      await this.userRepo.save(user);
    }

    this.logger.log('✅ Usuarios creados exitosamente.');
  }

  private async seedWorkOrdersAndMaterials() {
    const count = await this.workOrderRepo.count();
    if (count > 0) return;

    this.logger.log('🌱 Inicializando órdenes de trabajo y materiales reales de la contratista...');

    const jorge = await this.userRepo.findOne({ where: { username: 'jorge.paye' } });
    const cris = await this.userRepo.findOne({ where: { username: 'cristhian.paye' } });

    const seedData = [
      {
        order: {
          numSolicitud: '345625067',
          idOt: '5525684',
          idFtth: '2051585',
          loid: '2610717091',
          nombreCliente: 'CRISPIN MAMANI CABALLERO',
          telefonoCliente: '68081134',
          tipoEvento: EventType.NUEVA_CONEXION,
          fechaRecepcion: '2026-10-08',
          departamento: 'LA PAZ',
          provincia: 'MURILLO',
          ciudadLocalidad: 'EL ALTO',
          direccion: 'ZONA PASANKERI, CALLE 7 DE AGOSTO, CASA 485',
          referencia: 'FRENTE A LA IGLESIA ADVENTISTA 73520677',
          nodoOlt: 'OLT_CIUDAD_SATELITE_-_EL_ALTO',
          tarjetaOlt: '6',
          puertoGpon: '1-1-6-14',
          cajaNap: '110A',
          puertoNap: '/1/6',
          spliter: '110 / /1/1',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 0,
          estadoOt: WorkOrderStatus.COMPLETADA,
          precioTotalBs: 160.0,
          precioTotalUsd: 13.33,
          ayudante: 'NESTOR',
          observaciones: 'Instalación nueva completada con éxito. Potencia -19dBm.',
          tecnico: jorge,
        },
        material: {
          tensorDrop: 6,
          cintaAcero: 0,
          anillasGuia: 0,
          cableDrop: 90,
          cableCanal: 3.5,
          equiposRouter: 1,
          grampas8mm: 10,
          precintos: 4,
          evillas: 0,
          stbDecodificadores: 0,
          conectorC1: 1,
          cintaAislante: 0,
        },
      },
      {
        order: {
          numSolicitud: '345157951',
          idOt: '5495420',
          idFtth: '2045909',
          loid: '2609703574',
          nombreCliente: 'RODNY FRANZ EFREN TAPIA PINTO',
          telefonoCliente: '76535700',
          tipoEvento: EventType.INSTALACION_CON_STB,
          fechaRecepcion: '2026-09-23',
          departamento: 'LA PAZ',
          provincia: 'MURILLO',
          ciudadLocalidad: 'LA PAZ',
          direccion: 'ZONA CHASQUIPAMPA, CALLE 46, CASA 112',
          referencia: 'AVENIDA ESCULTOR, LADO TIENDA DE BARRIO',
          nodoOlt: 'LPZ-OLT-C600-ZTE-CHASQUIPAMPA',
          tarjetaOlt: 'GTGH/1.7/1',
          puertoGpon: '1-1-7-11',
          cajaNap: '110A',
          puertoNap: '/1/10',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 1,
          estadoOt: WorkOrderStatus.COMPLETADA,
          precioTotalBs: 180.0,
          precioTotalUsd: 15.0,
          ayudante: 'CRIS',
          observaciones: 'Instalación + Decodificador Android TV activado.',
          tecnico: jorge,
        },
        material: {
          tensorDrop: 4,
          cintaAcero: 0,
          anillasGuia: 0,
          cableDrop: 87,
          cableCanal: 17.5,
          equiposRouter: 1,
          grampas8mm: 19,
          precintos: 5,
          evillas: 0,
          stbDecodificadores: 1,
          conectorC1: 20,
          cintaAislante: 0,
        },
      },
      {
        order: {
          numSolicitud: '344640415',
          idOt: '5441001',
          nombreCliente: 'LARA DENISE MORALES REYES',
          telefonoCliente: '77218901',
          tipoEvento: EventType.NUEVA_CONEXION,
          fechaRecepcion: '2026-09-01',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'EL ALTO',
          direccion: 'VILLA ADELA, CALLE 4 ESQ. AV. BOLIVIA',
          cajaNap: '104B',
          puertoNap: '/1/2',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 0,
          estadoOt: WorkOrderStatus.COMPLETADA,
          precioTotalBs: 160.0,
          precioTotalUsd: 13.33,
          ayudante: 'NESTOR',
          tecnico: jorge,
        },
        material: {
          tensorDrop: 6,
          cintaAcero: 0,
          anillasGuia: 0,
          cableDrop: 90,
          cableCanal: 3.5,
          equiposRouter: 1,
          grampas8mm: 10,
          precintos: 2,
          evillas: 0,
          stbDecodificadores: 0,
          conectorC1: 0,
          cintaAislante: 0,
        },
      },
      {
        order: {
          numSolicitud: '344730320',
          idOt: '5441007',
          nombreCliente: 'ALEX VLADIMIR CANELAS PORCEL',
          telefonoCliente: '76112233',
          tipoEvento: EventType.INSTALACION_CON_STB,
          fechaRecepcion: '2026-09-04',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'EL ALTO',
          direccion: 'ZONA 16 DE JULIO, CALLE REYES #150',
          cajaNap: '120C',
          puertoNap: '/1/5',
          marcaOnt: 'HUAWEI',
          modeloOnt: 'HG8245H',
          cantidadStb: 1,
          estadoOt: WorkOrderStatus.COMPLETADA,
          precioTotalBs: 180.0,
          precioTotalUsd: 15.0,
          ayudante: 'CRIS / NESTOR',
          observaciones: 'Pase aéreo extenso con cinta de acero y anillas guía.',
          tecnico: cris,
        },
        material: {
          tensorDrop: 8,
          cintaAcero: 1,
          anillasGuia: 2,
          cableDrop: 149,
          cableCanal: 10.5,
          equiposRouter: 1,
          grampas8mm: 15,
          precintos: 5,
          evillas: 1,
          stbDecodificadores: 1,
          conectorC1: 15,
          cintaAislante: 0,
        },
      },
      {
        order: {
          numSolicitud: '344729660',
          idOt: '5441008',
          nombreCliente: 'ELLIOTH ALEJANDRO TORO ORTUÑO',
          telefonoCliente: '75223344',
          tipoEvento: EventType.INSTALACION_CON_STB,
          fechaRecepcion: '2026-09-04',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'EL ALTO',
          direccion: 'ZONA RIO SECO, CALLE TUPAC KATARI',
          cajaNap: '115A',
          puertoNap: '/1/8',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 2,
          estadoOt: WorkOrderStatus.COMPLETADA,
          precioTotalBs: 200.0, // 160 + 20 + 20
          precioTotalUsd: 16.66,
          ayudante: 'CRIS / NESTOR',
          tecnico: cris,
        },
        material: {
          tensorDrop: 6,
          cintaAcero: 0,
          anillasGuia: 0,
          cableDrop: 153,
          cableCanal: 4.0,
          equiposRouter: 1,
          grampas8mm: 12,
          precintos: 4,
          evillas: 0,
          stbDecodificadores: 2,
          conectorC1: 17,
          conectorC2: 2,
          cintaAislante: 0,
        },
      },
      {
        order: {
          numSolicitud: '344774487',
          idOt: '5441009',
          nombreCliente: 'LIZETH MERCEDES RAMOS MENDEZ',
          telefonoCliente: '73998877',
          tipoEvento: EventType.INSTALACION_CON_STB,
          fechaRecepcion: '2026-09-07',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'LA PAZ',
          direccion: 'ZONA SUR, OBRAJES, CALLE 14 #520',
          cajaNap: '130A',
          puertoNap: '/1/3',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 1,
          estadoOt: WorkOrderStatus.HOY,
          precioTotalBs: 180.0,
          precioTotalUsd: 15.0,
          ayudante: 'NESTOR',
          tecnico: jorge,
        },
        material: {
          tensorDrop: 10,
          cintaAcero: 0,
          anillasGuia: 0,
          cableDrop: 241,
          cableCanal: 6.2,
          equiposRouter: 1,
          grampas8mm: 14,
          precintos: 6,
          evillas: 0,
          stbDecodificadores: 1,
          conectorC1: 3,
          cintaAislante: 1,
        },
      },
      {
        order: {
          numSolicitud: '344774776',
          idOt: '5441010',
          nombreCliente: 'LUIS GUSTAVO CABRERA LA FUENTE',
          telefonoCliente: '71556677',
          tipoEvento: EventType.NUEVA_CONEXION,
          fechaRecepcion: '2026-09-07',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'LA PAZ',
          direccion: 'CALACOTO, CALLE 21, EDIF. CRISTAL PISO 4',
          cajaNap: '135B',
          puertoNap: '/1/1',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 0,
          estadoOt: WorkOrderStatus.HOY,
          precioTotalBs: 160.0,
          precioTotalUsd: 13.33,
          ayudante: 'NESTOR',
          tecnico: jorge,
        },
        material: {
          tensorDrop: 12,
          cintaAcero: 0,
          anillasGuia: 0,
          cableDrop: 237,
          cableCanal: 2.2,
          equiposRouter: 1,
          grampas8mm: 16,
          precintos: 8,
          evillas: 0,
          stbDecodificadores: 0,
          cintaAislante: 1,
        },
      },
      {
        order: {
          numSolicitud: '344899120',
          idOt: '5441011',
          nombreCliente: 'JUAN CARLOS HUANCA MAMANI',
          telefonoCliente: '72889900',
          tipoEvento: EventType.NUEVA_CONEXION,
          fechaRecepcion: '2026-10-20',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'EL ALTO',
          direccion: 'ZONA SENEKATA, AV. 6 DE MARZO #1020',
          cajaNap: '140A',
          puertoNap: '/1/7',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 0,
          estadoOt: WorkOrderStatus.REZAGADA,
          precioTotalBs: 160.0,
          precioTotalUsd: 13.33,
          ayudante: 'CRIS',
          tecnico: jorge,
        },
        material: {
          tensorDrop: 4,
          cableDrop: 110,
          cableCanal: 2.0,
          equiposRouter: 1,
          grampas8mm: 10,
          stbDecodificadores: 0,
        },
      },
      {
        order: {
          numSolicitud: '344911340',
          idOt: '5441012',
          nombreCliente: 'MARIA ELENA ROCHA FLORES',
          telefonoCliente: '74112233',
          tipoEvento: EventType.INSTALACION_CON_STB,
          fechaRecepcion: '2026-10-24',
          departamento: 'LA PAZ',
          ciudadLocalidad: 'EL ALTO',
          direccion: 'ZONA CIUDAD SATELITE, PLAN 400',
          cajaNap: '112A',
          puertoNap: '/1/3',
          marcaOnt: 'ZTE',
          modeloOnt: 'F660',
          cantidadStb: 1,
          estadoOt: WorkOrderStatus.FUTURA,
          precioTotalBs: 180.0,
          precioTotalUsd: 15.0,
          ayudante: 'NESTOR',
          tecnico: cris,
        },
        material: {
          tensorDrop: 5,
          cableDrop: 95,
          cableCanal: 3.0,
          equiposRouter: 1,
          grampas8mm: 12,
          stbDecodificadores: 1,
        },
      },
    ];

    for (const item of seedData) {
      const wo = this.workOrderRepo.create(item.order as any);
      const savedWo: any = await this.workOrderRepo.save(wo);

      const mat = this.materialRepo.create({
        ...item.material,
        workOrder: savedWo,
      } as any);
      await this.materialRepo.save(mat);
    }

    this.logger.log('✅ Órdenes y materiales inicializados con éxito.');
  }

  private async seedDevices() {
    const count = await this.deviceRepo.count();
    if (count > 0) return;

    this.logger.log('🌱 Inicializando equipos en Almacén OYM...');
    const jorge = await this.userRepo.findOne({ where: { username: 'jorge.paye' } });

    const initialDevices = [
      {
        tipoEquipo: DeviceType.STB_ANDROID_TV,
        marca: 'ZTE',
        modelo: 'B866V2',
        numeroSerie: 'ZTEGC9011823',
        macAddress: '98:DA:C4:1A:2B:3C',
        estado: DeviceStatus.INSTALADO,
        numSolicitud: '345157951',
        tecnico: jorge,
      },
      {
        tipoEquipo: DeviceType.STB_ANDROID_TV,
        marca: 'ZTE',
        modelo: 'B866V2',
        numeroSerie: 'ZTEGC9011824',
        macAddress: '98:DA:C4:1A:2B:3D',
        estado: DeviceStatus.ASIGNADO,
        tecnico: jorge,
      },
      {
        tipoEquipo: DeviceType.STB_ANDROID_TV,
        marca: 'ZTE',
        modelo: 'B866V2',
        numeroSerie: 'ZTEGC9011825',
        macAddress: '98:DA:C4:1A:2B:3E',
        estado: DeviceStatus.ASIGNADO,
        tecnico: jorge,
      },
      {
        tipoEquipo: DeviceType.ONT_ROUTER,
        marca: 'ZTE',
        modelo: 'F660',
        numeroSerie: 'ZTEGC8819201',
        macAddress: '24:0B:03:F4:A1:01',
        loid: '2610717091',
        estado: DeviceStatus.INSTALADO,
        numSolicitud: '345625067',
        tecnico: jorge,
      },
      {
        tipoEquipo: DeviceType.ONT_ROUTER,
        marca: 'HUAWEI',
        modelo: 'HG8245H',
        numeroSerie: '4857544321A881',
        macAddress: '48:57:02:11:9B:44',
        loid: '2607812903',
        estado: DeviceStatus.INSTALADO,
        numSolicitud: '344730320',
        tecnico: jorge,
      },
    ];

    for (const d of initialDevices) {
      const dev = this.deviceRepo.create(d as any);
      await this.deviceRepo.save(dev);
    }

    this.logger.log('✅ Equipos Almacén OYM inicializados.');
  }

  private async seedInitialLogs() {
    const count = await this.accessLogRepo.count();
    if (count > 0) return;

    const admin = await this.userRepo.findOne({ where: { username: 'admin' } });
    if (admin) {
      const log = this.accessLogRepo.create({
        user: admin,
        ipAddress: '127.0.0.1',
        browser: 'Chrome 122.0.0.0 (Windows NT 10.0)',
        evento: AccessEventType.INGRESO,
        detalles: 'Inicio de sesión inicial del sistema',
        usernameIntentado: 'admin',
      });
      await this.accessLogRepo.save(log);
    }
  }
}
