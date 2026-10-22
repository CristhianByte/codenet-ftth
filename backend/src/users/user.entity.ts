import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { WorkOrder } from '../work-orders/work-order.entity';
import { AccessLog } from '../logs/access-log.entity';

export enum UserRole {
  ADMIN = 'ADMIN',
  SUPERVISOR = 'SUPERVISOR',
  TECNICO = 'TECNICO',
}

@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn('increment')
  id: number;

  @Column()
  nombre: string;

  @Column()
  apellidoPaterno: string;

  @Column({ type: 'varchar', nullable: true })
  apellidoMaterno: string;

  @Column({ unique: true })
  username: string;

  @Column({ type: 'varchar', nullable: true })
  correo: string;

  @Column({ type: 'varchar', nullable: true })
  telefono: string;

  @Column()
  password: string;

  @Column({
    type: 'varchar',
    default: UserRole.TECNICO,
  })
  role: string;

  @Column({ default: 0 })
  failedAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lockUntil: Date | null;

  @Column({ type: 'varchar', nullable: true })
  resetToken: string | null;

  @Column({ type: 'timestamp', nullable: true })
  resetTokenExpires: Date | null;

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => WorkOrder, (wo: WorkOrder) => wo.tecnico)
  ordenesTrabajo: WorkOrder[];

  @OneToMany(() => AccessLog, (log: AccessLog) => log.user)
  accessLogs: AccessLog[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
