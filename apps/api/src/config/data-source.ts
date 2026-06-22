import { DataSource, DataSourceOptions } from 'typeorm';
import { RefreshToken } from '../auth/entities/refresh-token.entity';
import { User } from '../users/entities/user.entity';

// Load `.env` for the TypeORM CLI (migrations), which runs outside the Nest
// runtime / ConfigModule. Node 20.12+ ships this natively, so no `dotenv`.
try {
  process.loadEnvFile();
} catch {
  // `.env` is optional (e.g. env injected by the platform) — ignore if missing.
}

export const dataSourceOptions: DataSourceOptions = {
  type: 'postgres',
  host: process.env.DB_HOST ?? 'localhost',
  port: Number(process.env.DB_PORT ?? 5432),
  username: process.env.DB_USERNAME ?? 'postgres',
  password: process.env.DB_PASSWORD ?? 'postgres',
  database: process.env.DB_NAME ?? 'app',
  entities: [User, RefreshToken],
  migrations: ['dist/migrations/*.js'],
  // Schema is owned by migrations; never auto-sync in a checked-in config.
  synchronize: false,
};

/**
 * Used by the TypeORM CLI: `typeorm migration:run -d dist/config/data-source.js`.
 * Must be the file's only exported `DataSource` instance.
 */
export const AppDataSource = new DataSource(dataSourceOptions);
