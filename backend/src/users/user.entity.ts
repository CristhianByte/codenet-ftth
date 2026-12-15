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

/** Usuario real persistido en PostgreSQL. La contraseña siempre se guarda hasheada con bcrypt. */
@Entity('usuarios')
export class User {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', default: '', nullable: true })
  name: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  username: string;

  @Column({ type: 'varchar', unique: true, nullable: true })
  email: string | null;

  @Column({ type: 'varchar', default: '', nullable: true })
  password: string;

  @Column({ type: 'varchar', default: UserRole.TECNICO, nullable: true })
  role: UserRole;

  @Column({ type: 'varchar', nullable: true })
  phone: string | null;

  @Column({ type: 'varchar', nullable: true })
  location: string | null;

  @Column({ type: 'text', nullable: true })
  avatarUrl: string | null;

  /** Cotización individual del dólar en Bs (cada técnico administra la suya). */
  @Column({ type: 'decimal', precision: 10, scale: 2, default: 6.96, nullable: true })
  exchangeRate: number;

  @Column({ type: 'int', default: 0, nullable: true })
  failedAttempts: number;

  @Column({ type: 'timestamp', nullable: true })
  lockUntil: Date | null;

  @Column({ type: 'varchar', nullable: true })
  resetCode: string | null;

  @Column({ type: 'timestamp', nullable: true })
  resetCodeExpires: Date | null;

  @Column({ type: 'boolean', default: true, nullable: true })
  isActive: boolean;

  @OneToMany(() => WorkOrder, (wo) => wo.tecnico)
  ordenesTrabajo: WorkOrder[];

  @OneToMany(() => WorkOrder, (wo) => wo.tecnico2)
  ordenesTecnico2: WorkOrder[];

  @OneToMany(() => AccessLog, (log) => log.user)
  accessLogs: AccessLog[];

  @CreateDateColumn({ type: 'timestamp' })
  createdAt: Date;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
