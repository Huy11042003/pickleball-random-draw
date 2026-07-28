import { Column, CreateDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Event } from '../events/event.entity';
import { Participant } from '../participants/participant.entity';
@Entity('draw_pairs')
export class DrawPair {
  @PrimaryGeneratedColumn('uuid') id: string;
  @Column() eventId: string;
  @ManyToOne(() => Event, e => e.pairs, { onDelete: 'CASCADE' }) @JoinColumn({ name: 'eventId' }) event: Event;
  @Column() participantAId: string;
  @ManyToOne(() => Participant) @JoinColumn({ name: 'participantAId' }) participantA: Participant;
  @Column() participantBId: string;
  @ManyToOne(() => Participant) @JoinColumn({ name: 'participantBId' }) participantB: Participant;
  @Column('numeric', { precision: 4, scale: 2 }) totalRating: number;
  @Column() sequence: number;
  @CreateDateColumn() createdAt: Date;
}
