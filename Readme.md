# Projeto Node.js com Sequelize - Aula 06

## O que é ORM?

**ORM (Object-Relational Mapping)** é uma técnica que permite mapear dados entre sistemas incompatíveis usando linguagens orientadas a objetos. Em termos práticos:

- **Converte** tabelas do banco de dados em classes/objetos JavaScript
- **Abstrai** comandos SQL complexos em métodos simples
- **Facilita** o trabalho com bancos de dados relacionais

### Vantagens do ORM:
- ✅ Código mais limpo e legível
- ✅ Menos SQL manual (reduz erros)
- ✅ Validações automáticas
- ✅ Relacionamentos entre tabelas simplificados
- ✅ Migrations para controle de versão do banco

## O que é Sequelize?

**Sequelize** é um ORM para Node.js que suporta PostgreSQL, MySQL, MariaDB, SQLite e Microsoft SQL Server.

### Principais características:
- **Modelos**: Representam tabelas do banco como classes JavaScript
- **Migrations**: Scripts para criar/modificar estrutura do banco
- **Seeders**: Scripts para popular o banco com dados iniciais
- **Relacionamentos**: belongsTo, hasMany, belongsToMany
- **Validações**: Automáticas nos modelos
- **Transações**: Suporte completo

---

## 📦 Instalação

### Dependências principais:
```bash
npm install sequelize pg pg-hstore dotenv
```

### Dependências de desenvolvimento:
```bash
npm install --save-dev sequelize-cli
```

---

## 🚀 Comandos do Sequelize CLI

### Inicialização:
```bash
npx sequelize-cli init              # Cria estrutura inicial do projeto
```

### Modelos:
```bash
npx sequelize-cli model:generate --name User --attributes name:string,email:string,password:string
```

### Migrations:
```bash
npx sequelize-cli db:migrate        # Executa todas as migrations pendentes
npx sequelize-cli db:migrate:undo   # Desfaz última migration
npx sequelize-cli db:migrate:undo:all # Desfaz todas as migrations
npx sequelize-cli db:migrate:status # Mostra status das migrations

# Gerar migration manualmente:
npx sequelize-cli migration:generate --name nome-da-migration
```

### Seeds (dados iniciais):
```bash
npx sequelize-cli seed:generate --name demo-users  # Gera arquivo de seed
npx sequelize-cli db:seed:all                      # Executa todos os seeds
npx sequelize-cli db:seed --seed 20251104183542-demo-users.js  # Executa seed específico
npx sequelize-cli db:seed:undo                     # Desfaz último seed
npx sequelize-cli db:seed:undo:all                 # Desfaz todos os seeds
```

### Banco de dados:
```bash
npx sequelize-cli db:create         # Cria banco de dados
npx sequelize-cli db:drop           # Remove banco de dados
```

---

## 📜 Scripts úteis no package.json

Adicione no seu `package.json`:

```json
"scripts": {
  "db:create": "sequelize-cli db:create",
  "db:migrate": "sequelize-cli db:migrate", 
  "db:seed": "sequelize-cli db:seed:all",
  "db:reset": "sequelize-cli db:drop && sequelize-cli db:create && sequelize-cli db:migrate && sequelize-cli db:seed:all",
  "start": "node src/app.js"
}
```

### Executar scripts:
```bash
npm run db:reset    # Reset completo do banco
npm start          # Executa a aplicação
```

---

## 🗂️ Estrutura do projeto

```
src/
├── config/
│   ├── config.js       # Configuração ESM para aplicação
│   └── database.cjs    # Configuração CommonJS para CLI
├── models/
│   ├── index.js        # Carregamento automático dos modelos
│   ├── student.js      # Modelo Student (2 formas de criação)
│   ├── modulo.js       # Modelo Modulo
│   ├── disciplina.js   # Modelo Disciplina
│   └── studentdisciplina.js # Tabela intermediária (Many-to-Many)
├── migrations/         # Scripts de alteração do banco
├── seeders/           # Scripts de dados iniciais
└── app.js            # Arquivo principal com exemplos
```

---

## 🔗 Tipos de relacionamentos implementados

1. **belongsTo**: Student pertence a Modulo (1:N)
2. **hasMany**: Modulo tem muitos Students (1:N)
3. **belongsToMany**: Student ↔ Disciplina através de StudentDisciplina (N:N)

---

## ⚡ Executar o projeto

```bash
# 1. Configurar variáveis de ambiente
cp .env.example .env

# 2. Criar banco postgres no docker(executar docker compose da aula 04)
[githut aula04](https://github.com/joao-sotero/nodejs-aula04/blob/main/docker-compose.yml)

# 3. Executar a aplicação
npm start
```
