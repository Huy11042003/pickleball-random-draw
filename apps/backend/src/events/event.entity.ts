import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Participant } from '../participants/participant.entity';
import { DrawPair } from '../draws/draw-pair.entity';
@Entity('events')
export class Event {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() name: string;
  @Column() region: string;
  @Column() category: string;
  @Column('numeric', { precision: 4, scale: 2, default: 5.3 }) maxPairRating: number;
  @Column({ default: 'READY' }) status: string;
  @CreateDateColumn() createdAt: Date;
  @OneToMany(() => Participant, p => p.event) participants: Participant[];
  @OneToMany(() => DrawPair, p => p.event) pairs: DrawPair[];
}
