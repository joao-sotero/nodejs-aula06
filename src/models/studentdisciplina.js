import { Model } from "sequelize";

export default (sequelize, DataTypes) => {

class StudentDisciplina extends Model {}

StudentDisciplina.init(
    {
        studentId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Student',
                key: 'id',
            }
        },
        disciplinaId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Disciplina',
                key: 'id',
            }
        },
        nota: {
            type: DataTypes.DECIMAL(3, 1),
            allowNull: true,
        },
        semestre: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'StudentDisciplina',
        freezeTableName: true,
        timestamps: false,
    }
);

return StudentDisciplina;

};