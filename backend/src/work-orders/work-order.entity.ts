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
  FINALIZADO = 'FINALIZADO',
  EN_PROCESO = 'EN_PROCESO',
  FUTURA = 'FUTURA',
}

export enum EventType {
  NUEVA_CONEXION = 'NUEVA_CONEXION',
  INSTALACION_CON_STB = 'INSTALACION_CON_STB',
  ADICION_STB = 'ADICION_STB',
  FALLA_RECLAMO = 'FALLA_RECLAMO',
}

@Entity('ordenes_trabajo')
export class WorkOrder {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', default: '', nullable: true })
  numeroSolicitud: string;

  /** Auto-correlativo por técnico y mes, calculado en el servicio. */
  @Column({ type: 'varchar', default: '', nullable: true })
  idOt: string;

  @Column({ type: 'date', nullable: true })
  fechaRecepcion: string | null;

  @Column({ type: 'varchar', default: EventType.NUEVA_CONEXION, nullable: true })
  tipoEvento: string;

  @Column({ type: 'int', default: 0, nullable: true })
  cantidadStb: number;

  @Column({ type: 'varchar', default: WorkOrderStatus.FINALIZADO, nullable: true })
  estado: string;

  @Column({ type: 'varchar', default: '', nullable: true })
  nombreCliente: string;

  @Column({ type: 'varchar', nullable: true })
  telefonoCliente: string | null;

  @Column({ type: 'varchar', default: 'La Paz', nullable: true })
  departamento: string;

  @Column({ type: 'varchar', nullable: true })
  provincia: string | null;

  @Column({ type: 'varchar', nullable: true })
  localidad: string | null;

  @Column({ type: 'varchar', nullable: true })
  direccion: string | null;

  @ManyToOne(() => User, (user) => user.ordenesTrabajo, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'tecnicoId' })
  tecnico: User | null;

  @Column({ type: 'int', nullable: true })
  tecnicoId: number | null;

  @ManyToOne(() => User, (user) => user.ordenesTecnico2, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'tecnico2Id' })
  tecnico2: User | null;

  @Column({ type: 'int', nullable: true })
  tecnico2Id: number | null;

  @Column({ type: 'varchar', nullable: true })
  tecnico2Externo: string | null;

  @Column({ type: 'boolean', default: false, nullable: true })
  createdByAdmin: boolean;

  @Column({ type: 'varchar', nullable: true })
  cajaNap: string | null;

  @Column({ type: 'varchar', nullable: true })
  puertoNap: string | null;

  @Column({ type: 'varchar', nullable: true })
  nodoOlt: string | null;

  @Column({ type: 'varchar', default: 'ZTE', nullable: true })
  equipoMarca: string;

  @Column({ type: 'varchar', default: 'F6600P', nullable: true })
  equipoModelo: string;

  @Column({ type: 'varchar', nullable: true })
  equipoSerie: string | null;

  @Column({ type: 'text', nullable: true })
  observaciones: string | null;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 160, nullable: true })
  tarifaBs: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 22.99, nullable: true })
  tarifaUsd: number;

  @Column({ type: 'boolean', default: true, nullable: true })
  isActive: boolean;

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
