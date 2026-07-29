import {
  Column,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { Event } from '../events/event.entity';
import { SeedGroup } from '../enums/seed-group.enum';

@Entity('participants')
@Index(['eventId', 'code'], { unique: true })
export class Participant {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  eventId: string;

  @ManyToOne(() => Event, (event) => event.participants, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'eventId' })
  event: Event;

  @Column()
  code: string;

  @Column()
  fullName: string;

  @Column({ nullable: true })
  phone?: string;

  @Column('numeric', {
    precision: 4,
    scale: 2,
  })
  rating: number;

  @Column({
    type: 'enum',
    enum: SeedGroup,
  })
  seedGroup: SeedGroup;

  @Column({ default: false })
  drawn: boolean;

  // Chỉ backend được đọc trường này. Các truy vấn thông thường và API danh sách
  // sẽ không trả mã cặp bí mật ra frontend.
  @Column({
    nullable: true,
    select: false,
  })
  fixedPairCode?: string;
}
