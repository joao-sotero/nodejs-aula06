import { Model } from "sequelize";

export default (sequelize, DataTypes) => {

class Disciplina extends Model {}

Disciplina.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        }
    },
    {
        sequelize,
        modelName: 'Disciplina',
        freezeTableName: true,
        timestamps: false,
    }
);

// Definindo associações
Disciplina.associate = function(models) {
    // Uma disciplina tem muitos estudantes (através da tabela intermediária)
    Disciplina.belongsToMany(models.Student, {
        through: models.StudentDisciplina,
        foreignKey: 'disciplinaId',
        otherKey: 'studentId',
        as: 'students'
    });
};

return Disciplina;

};