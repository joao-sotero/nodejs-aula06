import { Model } from "sequelize";

export default (sequelize, DataTypes) => {

// TABELA INTERMEDIÁRIA (Junction Table)
// Conecta Student e Disciplina em relacionamento N:N (Many-to-Many)
// Permite que um student curse várias disciplinas E uma disciplina tenha vários students
// PLUS: Armazena dados extras da relação (nota, semestre)
class StudentDisciplina extends Model {}

StudentDisciplina.init(
    {
        // Chaves estrangeiras obrigatórias para o relacionamento N:N
        studentId: {
            type: DataTypes.INTEGER,          // FK para tabela Student
            allowNull: false,                 // Obrigatório
            references: {
                model: 'Student',             // Tabela referenciada
                key: 'id',                    // Campo referenciado
            }
        },
        disciplinaId: {
            type: DataTypes.INTEGER,          // FK para tabela Disciplina
            allowNull: false,                 // Obrigatório
            references: {
                model: 'Disciplina',          // Tabela referenciada
                key: 'id',                    // Campo referenciado
            }
        },
        
        // Campos extras específicos da relação Student-Disciplina
        nota: {
            type: DataTypes.DECIMAL(3, 1),   // Decimal 3 dígitos, 1 casa decimal (ex: 8.5)
            allowNull: true,                  // Opcional (pode não ter nota ainda)
            comment: 'Nota do estudante na disciplina (0.0 a 10.0)'
        },
        semestre: {
            type: DataTypes.STRING,           // Ex: "2024.1", "2024.2"
            allowNull: false,                 // Obrigatório saber quando cursou
            comment: 'Semestre em que o estudante cursou a disciplina'
        },
    },
    {
        sequelize,
        modelName: 'StudentDisciplina',
        freezeTableName: true,                // Não pluralizar nome
        timestamps: false,                    // Sem createdAt/updatedAt
        // Índice composto para evitar duplicatas
        indexes: [{
            unique: true,
            fields: ['studentId', 'disciplinaId', 'semestre'],  // Um student não pode cursar a mesma disciplina no mesmo semestre
            name: 'unique_student_disciplina_semestre'
        }]
    }
);

return StudentDisciplina;

};