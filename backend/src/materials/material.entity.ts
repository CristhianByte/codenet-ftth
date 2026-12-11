import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  OneToOne,
  JoinColumn,
  CreateDateColumn,
  UpdateDateColumn,
} from 'typeorm';
import { WorkOrder } from '../work-orders/work-order.entity';

@Entity('materiales_instalacion')
export class Material {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'int', default: 0, nullable: true })
  cintaAcero: number;

  @Column({ type: 'int', default: 0, nullable: true })
  anillasGuia: number;

  @Column({ type: 'int', default: 0, nullable: true })
  adaptadorCajaNap: number;

  @Column({ type: 'int', default: 0, nullable: true })
  tensorDrop: number;

  @Column({ type: 'decimal', precision: 8, scale: 2, default: 0, nullable: true })
  cableDrop: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, default: 0, nullable: true })
  cableCanal: number;

  @Column({ type: 'decimal', precision: 6, scale: 2, default: 0, nullable: true })
  cableUtp: number;

  @Column({ type: 'int', default: 0, nullable: true })
  grampas: number;

  @Column({ type: 'int', default: 0, nullable: true })
  precintos: number;

  @Column({ type: 'int', default: 0, nullable: true })
  evillas: number;

  @Column({ type: 'int', default: 0, nullable: true })
  cintaAislante: number;

  @Column({ type: 'int', default: 0, nullable: true })
  stbDecodificadores: number;

  @Column({ type: 'int', default: 1, nullable: true })
  rosetaOptica: number;

  @Column({ type: 'int', default: 1, nullable: true })
  patchCordScSc: number;

  @Column({ type: 'int', default: 1, nullable: true })
  adaptadorAcDc: number;

  @Column({ type: 'int', default: 1, nullable: true })
  patchCordUtp: number;

  @Column({ type: 'int', default: 2, nullable: true })
  terminalSc: number;

  @Column({ type: 'text', nullable: true })
  observaciones: string | null;

  @Column({ type: 'boolean', default: true, nullable: true })
  isActive: boolean;

  @OneToOne(() => WorkOrder, (wo) => wo.material, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workOrderId' })
  workOrder: WorkOrder;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
