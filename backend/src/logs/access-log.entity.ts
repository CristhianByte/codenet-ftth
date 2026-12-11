import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  CreateDateColumn,
} from 'typeorm';
import { User } from '../users/user.entity';

export enum AccessEventType {
  INGRESO = 'INGRESO',
  SALIDA = 'SALIDA',
  INTENTO_FALLIDO = 'INTENTO_FALLIDO',
  BLOQUEO_CUENTA = 'BLOQUEO_CUENTA',
  RECUPERACION_PASSWORD = 'RECUPERACION_PASSWORD',
  REGISTRO_USUARIO = 'REGISTRO_USUARIO',
  ORDEN_GUARDADA = 'ORDEN_GUARDADA',
  ORDEN_ELIMINADA = 'ORDEN_ELIMINADA',
}

@Entity('access_logs')
export class AccessLog {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'varchar', default: '', nullable: true })
  ipAddress: string;

  @Column({ type: 'varchar', default: '', nullable: true })
  browser: string;

  @Column({ type: 'varchar', default: AccessEventType.INGRESO, nullable: true })
  evento: string;

  @Column({ type: 'text', nullable: true })
  detalles: string | null;

  @Column({ type: 'varchar', nullable: true })
  usernameIntentado: string | null;

  @CreateDateColumn({ type: 'timestamp' })
  fechaHora: Date;

  @ManyToOne(() => User, (user) => user.accessLogs, {
    nullable: true,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'userId' })
  user: User | null;
}
