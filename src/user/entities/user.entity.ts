import { RoutePoliciesEnum } from 'src/auth/enum/route-policies.enum';
import {
  Column,
  CreateDateColumn,
  DeleteDateColumn,
  Entity,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  user_email: string;

  @Column({ type: 'varchar' })
  user_password: string;

  @Column({ type: 'varchar', unique: true })
  userName: string;

  @CreateDateColumn()
  createdAt: string;

  @UpdateDateColumn()
  updatedAt: string;

  @DeleteDateColumn()
  deletedAt: string;

  @Column({ default: true })
  active: boolean;

  @Column({ type: 'simple-array', default: [] })
  routePolicies: RoutePoliciesEnum[];
}
