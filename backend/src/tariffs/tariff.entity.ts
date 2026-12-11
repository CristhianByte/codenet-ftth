import { Entity, PrimaryGeneratedColumn, Column, UpdateDateColumn } from 'typeorm';

/** Tarifario global de servicios (singleton id = 1). El tipo de cambio es individual por técnico. */
@Entity('tarifario')
export class Tariff {
  @PrimaryGeneratedColumn({ type: 'int' })
  id: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 160, nullable: true })
  instalacionNueva: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 20, nullable: true })
  stbAdicional: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 60, nullable: true })
  adicionSolaStb: number;

  @Column({ type: 'decimal', precision: 10, scale: 2, default: 0, nullable: true })
  fallaReclamo: number;

  @UpdateDateColumn({ type: 'timestamp' })
  updatedAt: Date;
}
