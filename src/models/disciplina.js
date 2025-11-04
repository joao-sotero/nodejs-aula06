import { Model } from "sequelize";

export default (sequelize, DataTypes) => {

// Modelo Disciplina - representa as matérias do curso
// Exemplo: Matemática, Física, Química, etc.
class Disciplina extends Model {}

Disciplina.init(
    {
        id: {
            type: DataTypes.INTEGER,          // Chave primária
            autoIncrement: true,              // Auto incremento
            primaryKey: true,
        },
        nome: {
            type: DataTypes.STRING,           // Nome da disciplina (ex: "Matemática")
            allowNull: false,                 // Campo obrigatório
        },
        creditos: {
            type: DataTypes.INTEGER,          // Carga horária da disciplina
            allowNull: false,                 // Campo obrigatório
            comment: 'Número de créditos acadêmicos (1 crédito ≈ 15-18h de aula)'
        }
    },
    {
        sequelize,
        modelName: 'Disciplina',
        freezeTableName: true,                // Não pluralizar nome da tabela
        timestamps: false,                    // Sem campos createdAt/updatedAt
    }
);

// Definindo relacionamentos
Disciplina.associate = function(models) {
    
    // RELACIONAMENTO N:N (belongsToMany)
    // Uma disciplina tem muitos estudantes E um estudante tem muitas disciplinas
    Disciplina.belongsToMany(models.Student, {
        through: models.StudentDisciplina,    // Tabela intermediária
        foreignKey: 'disciplinaId',           // FK desta tabela na intermediária
        otherKey: 'studentId',                // FK da outra tabela na intermediária
        as: 'students'                        // Alias: disciplina.students
    });
};

return Disciplina;

};