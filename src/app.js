import db from './models/index.js';

try {
  await db.sequelize.authenticate();
  console.log('🟢 Conexão com o banco estabelecida com sucesso!');
  //await db.sequelize.sync(); // criar as tabelas conforme os modelos definidos
  await db.sequelize.sync({ force: true }); // descartar a tabela existente e criar uma nova
 // await db.sequelize.sync({ alter: true }); // Sincroniza modelos sem descartar dados
  console.log('🟢 Modelos sincronizados com o banco de dados com sucesso!');
} catch (error) {
  console.error('🔴 Erro ao conectar no banco:', error);
}

const { Student, Modulo, Disciplina, StudentDisciplina } = db;

await Modulo.bulkCreate([
  { nome: 'Módulo 1' },
  { nome: 'Módulo 2' },
  { nome: 'Módulo 3' },
]);

await Disciplina.bulkCreate([
  { nome: 'Matemática', creditos: 4 },
  { nome: 'Física', creditos: 3 },
  { nome: 'Química', creditos: 3 },
]);

//-------------------------------------------------------------------------------------------------------------

const student1 = await Student.create({
  name: 'João Silva',
  age: 20,
  class: 'Matemática',
  moduloId: 1
});

console.log('🟢 Estudante criado com ID:', student1.id);
student1.age = 21;
console.log('🟢 Estudante idade alterada para:', student1.age);
await student1.reload(); // recarregar os dados do banco, desfazendo a alteração local
student1.age = 21;
await student1.save();
console.log('🟢 Estudante atualizado com nova idade:', student1.age);

student1.set({ class: 'Biologia', age: 22 });
await student1.save();
console.log('🟢 Estudante atualizado com nova classe e idade:', student1.class, student1.age);

await student1.update({ class: 'Química', age: 23 });
console.log('🟢 Estudante atualizado com nova classe e idade via update():', student1.class, student1.age);

await student1.destroy();
console.log('🟢 Estudante deletado com sucesso');
//-------------------------------------------------------------------------------------------------------------

let student2 = Student.build({
  name: 'Maria Souza',
  age: 22,
  class: 'Física',
  moduloId: 2
});

await student2.save();
console.log('🟢 Estudante criado com ID:', student2.id);

student2.class = 'Química';
await student2.save();
console.log('🟢 Estudante atualizado com nova classe:', student2.class);

student2.set({ class: 'Biologia', age: 22 });
await student2.save();
console.log('🟢 Estudante atualizado com nova classe e idade:', student2.class, student2.age);

await student2.update({ class: 'Matemática', age: 23 });
console.log('🟢 Estudante atualizado com nova classe e idade via update():', student2.class, student2.age);

await student2.destroy();
console.log('🟢 Estudante deletado com sucesso');

//-------------------------------------------------------------------------------------------------------------

student2 = Student.build({
  name: 'Maria Souza2',
  age: 22,
  class: 'Física',
  moduloId: 2
});
await student2.save();
console.log('🟢 Estudante criado com ID:', student2.id);

let students = await Student.findAll({ raw: true });
console.log('🟢 Lista de estudantes:', students);

students = await Student.findAll({ where: { class: 'Matemática' }, raw: true });
console.log('🟢 Estudantes da classe Matemática:', students);

students = await Student.findAll({
    attributes: [
        'id',
        'name',
        [db.sequelize.fn('COUNT', db.sequelize.col('name')), 'n_of_students']// contar número de estudantes com o mesmo nome
    ],
    where: { age: { [db.Sequelize.Op.gte]: 20 }, class: 'Física' },// idade igual ou superior a 20
    group: ['id', 'name'],// agrupar por id e name já que estamos usando COUNT
    order: [['name', 'ASC']],// ordenar por nome ascendente
    limit: 5,// limitar a 5 resultados
    raw: true // retorna apenas os dados sem metadados do Sequelize
});
console.log('🟢 Estudantes com idade >= 20:', students);

students = await Student.findAll({ offset: 5, limit: 5, raw: true });
console.log('🟢 Estudantes com offset 5 e limit 5:', students);

await Student.increment({ age: 5 }, { where: { id: student2.id } }); // Will increase age to 27

await Student.findByPk(student2.id, { raw: true }).then(updatedStudent => {
    console.log('🟢 Estudante após incrementos/decrementos na idade:', updatedStudent);
});

await Student.increment({ age: -10 }, { where: { id: student2.id } }); // Will decrease age to 17

const student3 = await Student.findOne({ where: { id: student2.id } }); // removido raw: true para ter acesso aos métodos
console.log('🟢 Estudante após incrementos/decrementos na idade:', student3.toJSON());

student3.password = 'novaSenha';

console.log('🟢 Estudante após incrementos/decrementos na idade:', student3.toJSON());


console.log('🟢 Estudante 3:', student3.description);

await Student.findOne({ where: { id: student3.id }, include: [{
    model: Modulo,
    as: 'modulo',
     attributes: ['id', 'nome']
  }]}).then(student => {
    console.log('🟢 Estudante encontrado:', student.modulo.nome);
});

//-------------------------------------------------------------------------------------------------------------
// Exemplos de relacionamento Many-to-Many

// Associar estudante às disciplinas usando a tabela intermediária
await StudentDisciplina.bulkCreate([
  { studentId: student2.id, disciplinaId: 1, nota: 8.5, semestre: '2024.1' },
  { studentId: student2.id, disciplinaId: 2, nota: 7.0, semestre: '2024.1' },
]);

// Buscar estudante com suas disciplinas
const studentComDisciplinas = await Student.findByPk(student2.id, {
  include: [{
    model: Disciplina,
    as: 'disciplinas',
    through: { attributes: ['nota', 'semestre'] }
  }]
});
console.log('🟢 Estudante com disciplinas:', JSON.stringify(studentComDisciplinas, null, 2));

// Buscar disciplina com seus estudantes
const disciplinaComStudents = await Disciplina.findByPk(1, {
  include: [{
    model: Student,
    as: 'students',
    through: { attributes: ['nota', 'semestre'] }
  }]
});
console.log('🟢 Disciplina com estudantes:', JSON.stringify(disciplinaComStudents, null, 2));

//------------------------------------------------------------------------------------------------------

await Student.destroy({ where: { id: student2.id } });
console.log('🟢 Estudante deletado com sucesso');