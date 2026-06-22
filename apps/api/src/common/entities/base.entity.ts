import {
  BeforeInsert,
  CreateDateColumn,
  PrimaryColumn,
  UpdateDateColumn,
} from 'typeorm';
import { v7 as uuidv7 } from 'uuid';

/**
 * Shared base for every entity:
 * - `id`: UUID v7, generated in the app (TypeORM's `@PrimaryGeneratedColumn('uuid')`
 *   only emits v4). v7 is time-ordered, which keeps b-tree index inserts sequential.
 * - `createdAt` / `updatedAt`: managed by TypeORM, stored as `timestamptz`.
 */
export abstract class BaseEntity {
  @PrimaryColumn({ type: 'uuid' })
  id: string;

  @CreateDateColumn({ type: 'timestamptz' })
  readonly createdAt: Date;

  @UpdateDateColumn({ type: 'timestamptz' })
  readonly updatedAt: Date;

  @BeforeInsert()
  protected generateId(): void {
    if (!this.id) {
      this.id = uuidv7();
    }
  }
}
