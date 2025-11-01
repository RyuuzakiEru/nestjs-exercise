import { MigrationInterface, QueryRunner } from 'typeorm';

export class InitialMigration1762026725261 implements MigrationInterface {
  name = 'InitialMigration1762026725261';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      CREATE TABLE "books" (
        "id" uuid NOT NULL,
        "title" character varying(255) NOT NULL,
        "author" character varying(255) NOT NULL,
        "isbn" character varying(50),
        "status" character varying(255) NOT NULL,
        "addedAt" TIMESTAMP NOT NULL,
        "completedAt" TIMESTAMP,
        "progressPercentage" integer,
        "progressCurrentPage" integer,
        "progressNotes" text,
        "createdAt" TIMESTAMP NOT NULL DEFAULT now(),
        "updatedAt" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_f3f2f25a099d24e12545b70b022" PRIMARY KEY ("id")
      )
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE IF EXISTS "books"`);
  }
}
