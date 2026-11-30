#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/53f5fcf9b40c14b2fbc37f66e846867eb81a2fd00c50602740d049bc5f85a9ca/contract';
import endContract from '../../snapshots/53f5fcf9b40c14b2fbc37f66e846867eb81a2fd00c50602740d049bc5f85a9ca/contract.json' with { type: 'json' };
import {
  Migration,
  MigrationCLI,
  col,
  fn,
  lit,
  primaryKey,
  sql,
} from '@prisma/orm-postgres/migration';

export default class M extends Migration<never, End> {
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.createSchema({ schema: 'public' }),
      this.createTable({
        schema: 'public',
        table: 'Application',
        columns: [
          col('candidate_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('company_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_on', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('current_steps', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('designation', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('my_notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('resume_id', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('stage', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('status', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('tracking_url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'ApplicationStep',
        columns: [
          col('application_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('notes', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('step_date', 'timestamptz(3)', {
            notNull: true,
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('step_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Candidate',
        columns: [
          col('email', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Company',
        columns: [
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('is_verified', 'bool', {
            notNull: true,
            default: lit(false),
            codecRef: { codecId: 'pg/bool@1' },
          }),
          col('logo', 'text', { codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('normalised_name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('url', 'text', { codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.createTable({
        schema: 'public',
        table: 'Resume',
        columns: [
          col('candidate_id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('created_at', 'timestamptz(3)', {
            notNull: true,
            default: fn(sql`now()`),
            codecRef: { codecId: 'pg/timestamptz-date@1', typeParams: { precision: 3 } },
          }),
          col('id', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('name', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
          col('resume_link', 'text', { notNull: true, codecRef: { codecId: 'pg/text@1' } }),
        ],
        constraints: [primaryKey(['id'])],
      }),
      this.addUnique({
        schema: 'public',
        table: 'Candidate',
        constraint: 'Candidate_email_key',
        columns: ['email'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Application',
        index: 'Application_candidate_id_idx_2164cd9a',
        columns: ['candidate_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Application',
        index: 'Application_company_id_idx_1303a718',
        columns: ['company_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Application',
        index: 'Application_resume_id_idx_60638727',
        columns: ['resume_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'ApplicationStep',
        index: 'ApplicationStep_application_id_idx_e32e1f6e',
        columns: ['application_id'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Resume',
        index: 'Resume_candidate_id_idx_2164cd9a',
        columns: ['candidate_id'],
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Application',
        foreignKey: {
          name: 'Application_candidate_id_fkey',
          columns: ['candidate_id'],
          references: { schema: 'public', table: 'Candidate', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Application',
        foreignKey: {
          name: 'Application_company_id_fkey',
          columns: ['company_id'],
          references: { schema: 'public', table: 'Company', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Application',
        foreignKey: {
          name: 'Application_resume_id_fkey',
          columns: ['resume_id'],
          references: { schema: 'public', table: 'Resume', columns: ['id'] },
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'ApplicationStep',
        foreignKey: {
          name: 'ApplicationStep_application_id_fkey',
          columns: ['application_id'],
          references: { schema: 'public', table: 'Application', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Resume',
        foreignKey: {
          name: 'Resume_candidate_id_fkey',
          columns: ['candidate_id'],
          references: { schema: 'public', table: 'Candidate', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
