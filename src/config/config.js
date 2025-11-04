import 'dotenv/config';

export default {
  username: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  host: process.env.DB_HOST,
  dialect: 'postgres',
  pool: {
    max: 5,
    min: 0,
    acquire: 30000,
    idle: 10000
  },
  logging: true, // desabilita logs SQL
  // Configuração para não retornar metadados
  dialectOptions: {
    // Não inclui metadados nas respostas das queries
    // Para PostgreSQL não há uma opção específica aqui para metadados
  },
};
