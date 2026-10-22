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
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column({ default: 0 })
  tensorDrop: number; // Cantidad de tensores

  @Column({ default: 0 })
  cintaAcero: number; // Metros o tramos de cinta de acero

  @Column({ default: 0 })
  anillasGuia: number; // Anillas guía

  @Column({ type: 'decimal', precision: 8, scale: 2, default: 0 })
  cableDrop: number; // Metros de cable drop óptico (ej: 90, 87, 111, 150)

  @Column({ type: 'decimal', precision: 6, scale: 2, default: 0 })
  cableCanal: number; // Metros de cable canal (ej: 3.50, 17.5, 1.50)

  @Column({ default: 1 })
  equiposRouter: number; // Router ONT (ZTE/Huawei)

  @Column({ default: 0 })
  grampas8mm: number; // Grampas 8mm (ej: 10, 19, 8, 25)

  @Column({ default: 0 })
  precintos: number; // Precintos plásticos

  @Column({ default: 0 })
  evillas: number; // Hebillas de acero

  @Column({ default: 0 })
  stbDecodificadores: number; // Cantidad de STB / Android TV instalados (ej: 1, 2)

  @Column({ default: 0 })
  conectorC1: number; // Conector mecánico / rápido C1

  @Column({ default: 0 })
  conectorC2: number; // Conector C2

  @Column({ default: 0 })
  conectorC3: number; // Conector C3

  @Column({ default: 0 })
  cintaAislante: number; // Rollos o tramos de aislante

  @Column({ default: 0 })
  rosetaOptica: number;

  @Column({ default: 0 })
  terminalSc: number;

  @Column({ default: 0 })
  patchCordSc: number;

  @Column({ default: 1 })
  adaptadorAc: number;

  @Column({ type: 'text', nullable: true })
  observaciones: string;

  @Column({ default: true })
  isActive: boolean; // Eliminación lógica

  @OneToOne(() => WorkOrder, (wo) => wo.material, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'workOrderId' })
  workOrder: WorkOrder;

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
