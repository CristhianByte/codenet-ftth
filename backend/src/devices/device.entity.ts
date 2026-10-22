import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../users/user.entity';
import { WorkOrder } from '../work-orders/work-order.entity';

export enum DeviceType {
  ONT_ROUTER = 'ONT_ROUTER',
  STB_ANDROID_TV = 'STB_ANDROID_TV',
}

export enum DeviceStatus {
  ASIGNADO = 'ASIGNADO',
  INSTALADO = 'INSTALADO',
  DEFECTUOSO = 'DEFECTUOSO',
  RETIRADO = 'RETIRADO',
}

@Entity('inventario_equipos')
export class Device {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ default: DeviceType.STB_ANDROID_TV })
  tipoEquipo: string;

  @Column({ default: 'ZTE' })
  marca: string; // ZTE, HUAWEI, SEI, SKYWORTH

  @Column({ default: 'B866V2' })
  modelo: string; // F660, B866V2, etc.

  @Column({ unique: true })
  numeroSerie: string; // Ej: ZTEGC8492018

  @Column({ type: 'varchar', nullable: true })
  macAddress: string;

  @Column({ type: 'varchar', nullable: true })
  loid: string;

  @Column({ default: DeviceStatus.ASIGNADO })
  estado: string; // ASIGNADO, INSTALADO, DEFECTUOSO

  @Column({ type: 'varchar', nullable: true })
  numSolicitud: string; // Nro de orden vinculada

  @Column({ type: 'text', nullable: true })
  fotoFrontal: string; // Base64 o URL foto frontal

  @Column({ type: 'text', nullable: true })
  fotoTrasera: string; // Base64 o URL foto posterior con serial

  @Column({ type: 'text', nullable: true })
  firmaCliente: string; // Base64 firma cliente

  @Column({ type: 'timestamp', nullable: true })
  fechaInstalacion: Date | null;

  @Column({ default: true })
  isActive: boolean;

  @ManyToOne(() => User, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'tecnicoId' })
  tecnico: User | null;

  @ManyToOne(() => WorkOrder, { nullable: true, onDelete: 'SET NULL' })
  @JoinColumn({ name: 'workOrderId' })
  workOrder: WorkOrder | null;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
