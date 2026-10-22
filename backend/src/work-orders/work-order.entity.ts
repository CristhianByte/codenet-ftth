import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  OneToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { Material } from '../materials/material.entity';

export enum WorkOrderStatus {
  PENDIENTE = 'PENDIENTE',
  HOY = 'HOY',
  REZAGADA = 'REZAGADA',
  FUTURA = 'FUTURA',
  EN_PROCESO = 'EN_PROCESO',
  COMPLETADA = 'COMPLETADA',
  CANCELADA = 'CANCELADA',
}

export enum EventType {
  NUEVA_CONEXION = 'NUEVA_CONEXION', // 160 Bs (13.33 USD)
  INSTALACION_CON_STB = 'INSTALACION_CON_STB', // 180 Bs (160 + 20) (15.00 USD)
  ADICION_STB = 'ADICION_STB', // 60 Bs (5.00 USD)
  FALLA_RECLAMO = 'FALLA_RECLAMO',
}

@Entity('ordenes_trabajo')
export class WorkOrder {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ unique: true })
  numSolicitud: string; // Ej: 345625067

  @Column({ nullable: true })
  idOt: string; // Ej: 5525684

  @Column({ nullable: true })
  idFtth: string; // Ej: 2051585

  @Column({ nullable: true })
  loid: string; // Ej: 2610717091

  @Column()
  nombreCliente: string; // Ej: CRISPIN MAMANI CABALLERO

  @Column({ nullable: true })
  telefonoCliente: string; // Ej: 68081134

  @Column({ default: EventType.NUEVA_CONEXION })
  tipoEvento: string;

  @Column({ nullable: true })
  fechaRecepcion: string; // Ej: 2026-10-08

  @Column({ nullable: true })
  departamento: string; // Ej: LA PAZ

  @Column({ nullable: true })
  provincia: string; // Ej: MURILLO

  @Column({ nullable: true })
  ciudadLocalidad: string; // Ej: EL ALTO

  @Column({ nullable: true })
  direccion: string; // Ej: ZONA PASANKERI, CALLE 7 DE AGOSTO, CASA 485

  @Column({ nullable: true })
  referencia: string; // Ej: FRENTE A LA IGLESIA ADVENTISTA

  @Column({ nullable: true })
  nodoOlt: string; // Ej: OLT_CIUDAD_SATELITE_-_EL_ALTO

  @Column({ nullable: true })
  tarjetaOlt: string; // Ej: 6

  @Column({ nullable: true })
  puertoGpon: string; // Ej: 1-1-6-14

  @Column({ nullable: true })
  cajaNap: string; // Ej: 110A

  @Column({ nullable: true })
  puertoNap: string; // Ej: /1/6

  @Column({ nullable: true })
  spliter: string; // Ej: 110 / /1/1

  @Column({ nullable: true, default: 'ZTE' })
  marcaOnt: string; // ZTE, HUAWEI

  @Column({ nullable: true, default: 'F660' })
  modeloOnt: string;

  @Column({ nullable: true })
  serieOnt: string;

  @Column({ default: 0 })
  cantidadStb: number; // Decodificadores Android TV

  @Column({
    type: 'varchar',
    default: WorkOrderStatus.PENDIENTE,
  })
  estadoOt: string;

  @Column({ type: 'decimal', precision: 8, scale: 2, default: 160.0 })
  precioTotalBs: number; // Monto calculado en Bolivianos

  @Column({ type: 'decimal', precision: 8, scale: 2, default: 13.33 })
  precioTotalUsd: number; // Monto equivalente en USD (1$ = 12 Bs)

  @Column({ nullable: true })
  ayudante: string; // Nombre del técnico ayudante (ej: NESTOR, CRIS)

  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @Column({ default: true })
  isActive: boolean; // Eliminación lógica

  @ManyToOne(() => User, (user) => user.ordenesTrabajo, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'tecnicoId' })
  tecnico: User | null;

  @OneToOne(() => Material, (mat) => mat.workOrder, {
    cascade: true,
    eager: true,
  })
  material: Material;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
