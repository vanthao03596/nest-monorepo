import { MigrationInterface, QueryRunner } from "typeorm";

export class AddUserPasswordHash1782104155000 implements MigrationInterface {
    name = 'AddUserPasswordHash1782104155000'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" ADD "passwordHash" character varying NOT NULL`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "users" DROP COLUMN "passwordHash"`);
    }

}
