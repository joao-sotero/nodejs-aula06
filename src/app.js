// =====================================
// EXEMPLO PRÁTICO: SISTEMA ACADÊMICO
// =====================================
// Este arquivo demonstra o uso do Sequelize ORM com relacionamentos:
// - 1:N (Student belongsTo Modulo)
// - N:N (Student belongsToMany Disciplina através de StudentDisciplina)

import db from './models/index.js';

// STEP 1: Conectar e sincronizar com o banco
try {
  await db.sequelize.authenticate();                    // Testa conexão
  console.log('🟢 Conexão com o banco estabelecida com sucesso!');
  
  // Opções de sincronização:
  // await db.sequelize.sync();                        // Cria tabelas se não existir
  await db.sequelize.sync({ force: true });           // APAGA e recria todas as tabelas
  // await db.sequelize.sync({ alter: true });         // Altera estrutura mantendo dados
  
  console.log('🟢 Modelos sincronizados com o banco de dados com sucesso!');
} catch (error) {
  console.error('🔴 Erro ao conectar no banco:', error);
}

// STEP 2: Importar modelos do banco
const { Student, Modulo, Disciplina, StudentDisciplina } = db;

// STEP 3: Inserir dados iniciais (seeds)
console.log('\n📚 === INSERINDO DADOS INICIAIS ===');

// Criar módulos usando bulkCreate (inserção em lote)
await Modulo.bulkCreate([
  { nome: 'Módulo 1' },
  { nome: 'Módulo 2' },
  { nome: 'Módulo 3' },
]);
console.log('✅ Módulos criados');

// Criar disciplinas com carga horária (créditos)
await Disciplina.bulkCreate([
  { nome: 'Matemática', creditos: 4 },      // Disciplina pesada
  { nome: 'Física', creditos: 3 },          // Disciplina média
  { nome: 'Química', creditos: 3 },         // Disciplina média
]);
console.log('✅ Disciplinas criadas');

console.log('\n👨‍🎓 === OPERAÇÕES CRUD - EXEMPLO 1 ===');

// CREATE: Criar um novo estudante
const student1 = await Student.create({
  name: 'João Silva',               // Nome do estudante
  age: 20,                         // Idade
  class: 'Matemática',             // Turma (será convertido para maiúsculo pelo getter)
  moduloId: 1                      // FK: referencia o Modulo.id = 1
});

console.log('🟢 Estudante criado com ID:', student1.id);

// ALTERAÇÃO LOCAL (apenas na memória)
student1.age = 21;
console.log('🟢 Idade alterada localmente para:', student1.age);

// RELOAD: Recarrega dados do banco (desfaz alterações locais)
await student1.reload();
console.log('🔄 Após reload, idade volta para:', student1.age);

// ALTERAÇÃO + SAVE: Modifica e salva no banco
student1.age = 21;
await student1.save();
console.log('� Idade salva no banco:', student1.age);

// UPDATE: Diferentes formas de atualizar registros

// Método 1: set() + save() - Para múltiplos campos
student1.set({ class: 'Biologia', age: 22 });    // Define novos valores
await student1.save();                            // Salva todas as alterações
console.log('� Método set+save:', student1.class, student1.age);

// Método 2: update() - Atualiza e salva em uma operação
await student1.update({ class: 'Química', age: 23 });
console.log('⚡ Método update:', student1.class, student1.age);

// DELETE: Remover registro
await student1.destroy();
console.log('🗑️ Estudante deletado com sucesso');

console.log('\n👩‍🎓 === OPERAÇÕES CRUD - EXEMPLO 2 ===');

// BUILD + SAVE: Alternativa ao create() - em duas etapas
let student2 = Student.build({              // Cria instância em memória (não salva ainda)
  name: 'Maria Souza',
  age: 22,
  class: 'Física',                         // Será convertido para "FÍSICA" pelo getter
  moduloId: 2                              // FK para Modulo.id = 2
});

await student2.save();                      // Agora salva no banco
console.log('🏗️ Estudante criado via build+save, ID:', student2.id);

// Atualização simples
student2.class = 'Química';                 // Altera valor
await student2.save();                      // Persiste alteração
console.log('� Classe atualizada para:', student2.class);

student2.set({ class: 'Biologia', age: 22 });
await student2.save();
console.log('🟢 Estudante atualizado com nova classe e idade:', student2.class, student2.age);

await student2.update({ class: 'Matemática', age: 23 });
console.log('🟢 Estudante atualizado com nova classe e idade via update():', student2.class, student2.age);

await student2.destroy();
console.log('🟢 Estudante deletado com sucesso');

console.log('\n📊 === CONSULTAS (QUERIES) ===');

// Criar mais um estudante para os exemplos de consulta
student2 = Student.build({
  name: 'Maria Souza2',
  age: 22,
  class: 'Física',
  moduloId: 2
});
await student2.save();
console.log('🆕 Estudante adicional criado, ID:', student2.id);

// CONSULTA 1: Buscar todos os registros
let students = await Student.findAll({ raw: true });    // raw: true = apenas dados, sem métodos
console.log('� Todos os estudantes:', students);

// CONSULTA 2: Buscar com filtro WHERE
students = await Student.findAll({ 
  where: { class: 'Matemática' },                       // SQL: WHERE class = 'Matemática'
  raw: true 
});
console.log('� Estudantes da classe Matemática:', students);

// CONSULTA 3: Busca complexa com agregação e filtros
students = await Student.findAll({
    attributes: [
        'id',                                                               // Campo simples
        'name',                                                             // Campo simples
        [db.sequelize.fn('COUNT', db.sequelize.col('name')), 'n_of_students']  // Função SQL COUNT
    ],
    where: { 
        age: { [db.Sequelize.Op.gte]: 20 },                                // WHERE age >= 20
        class: 'Física'                                                     // AND class = 'Física'
    },
    group: ['id', 'name'],                                                  // GROUP BY id, name (obrigatório com COUNT)
    order: [['name', 'ASC']],                                              // ORDER BY name ASC
    limit: 5,                                                              // LIMIT 5
    raw: true                                                              // Retorna objeto simples
});
console.log('� Consulta complexa (idade >= 20):', students);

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

console.log('\n🔗 === RELACIONAMENTOS N:N (MANY-TO-MANY) ===');

// STEP 1: Matricular estudante em disciplinas via tabela intermediária
await StudentDisciplina.bulkCreate([
  { 
    studentId: student2.id,           // FK: Qual estudante
    disciplinaId: 1,                  // FK: Qual disciplina (Matemática)
    nota: 8.5,                       // Dado extra: nota obtida
    semestre: '2024.1'               // Dado extra: quando cursou
  },
  { 
    studentId: student2.id,           // Mesmo estudante
    disciplinaId: 2,                  // Disciplina diferente (Física)
    nota: 7.0, 
    semestre: '2024.1' 
  },
]);
console.log('📚 Estudante matriculado em disciplinas');

// STEP 2: Consultar estudante com suas disciplinas (include com through)
const studentComDisciplinas = await Student.findByPk(student2.id, {
  include: [{
    model: Disciplina,                              // Tabela relacionada
    as: 'disciplinas',                              // Alias definido no relacionamento
    through: { attributes: ['nota', 'semestre'] }   // Dados da tabela intermediária
  }]
});
console.log('�‍🎓 Estudante com suas disciplinas:');
console.log(JSON.stringify(studentComDisciplinas, null, 2));

// STEP 3: Consultar disciplina com seus estudantes (lado oposto)
const disciplinaComStudents = await Disciplina.findByPk(1, {
  include: [{
    model: Student,                                 // Tabela relacionada
    as: 'students',                                 // Alias definido no relacionamento  
    through: { attributes: ['nota', 'semestre'] }   // Dados da tabela intermediária
  }]
});
console.log('� Disciplina com seus estudantes:');
console.log(JSON.stringify(disciplinaComStudents, null, 2));

console.log('\n🧹 === LIMPEZA FINAL ===');

// Deletar estudante (automaticamente remove registros da tabela intermediária)
await Student.destroy({ where: { id: student2.id } });
console.log('�️ Estudante e suas matrículas deletados com sucesso');

console.log('\n✅ === EXEMPLO CONCLUÍDO ===');
console.log('Este exemplo demonstrou:');
console.log('- ✅ Modelos com diferentes sintaxes (Model.init vs sequelize.define)');
console.log('- ✅ Relacionamentos 1:N e N:N');
console.log('- ✅ Operações CRUD completas');
console.log('- ✅ Consultas com filtros, agregações e joins');
console.log('- ✅ Getters/Setters personalizados');
console.log('- ✅ Campos virtuais e validações');
console.log('- ✅ Tabelas intermediárias com dados extras');