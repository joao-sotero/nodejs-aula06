npm install sequelize sequelize-cli
npm install pg pg-hstore 

npx sequelize init

npx sequelize model:generate --name User --attributes name:string,email:string,password:string

npx sequelize db:migrate
npx sequelize db:migrate:undo
npx sequelize db:migrate:undo:all

npx sequelize seed:generate --name demo-users
npx sequelize db:seed:all
npx sequelize db:seed --seed 20251104183542-demo-users.js
npx sequelize db:seed:undo
npx sequelize db:seed:undo:all

npx sequelize db:drop
npx sequelize db:create

npx sequelize db:migrate:status


"scripts": {
  "db:create": "sequelize db:create",
  "db:migrate": "sequelize db:migrate",
  "db:seed": "sequelize db:seed:all",
  "db:reset": "sequelize db:drop && sequelize db:create && sequelize db:migrate && sequelize db:seed:all"
}
npm run db:reset


npm install -g sequelize-mig
