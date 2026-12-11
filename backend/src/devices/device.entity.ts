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
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', default: DeviceType.STB_ANDROID_TV, nullable: true })
  tipoEquipo: string;

  @Column({ type: 'varchar', default: 'ZTE', nullable: true })
  marca: string;

  @Column({ type: 'varchar', default: 'B866V2', nullable: true })
  modelo: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  numeroSerie: string | null;

  @Column({ type: 'varchar', nullable: true })
  macAddress: string | null;

  @Column({ type: 'varchar', default: DeviceStatus.ASIGNADO, nullable: true })
  estado: string;

  @Column({ type: 'varchar', nullable: true })
  numSolicitud: string | null;

  @Column({ type: 'timestamp', nullable: true })
  fechaInstalacion: Date | null;

  @Column({ type: 'boolean', default: true, nullable: true })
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
