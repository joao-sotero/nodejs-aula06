import { Model } from "sequelize";

export default (sequelize, DataTypes) => {

// FORMA 1: Usando Model.init() - Estendendo a classe Model
class Modulo extends Model {
    // Adicione métodos ou propriedades personalizados aqui, se necessário
}

Modulo.init(
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            unique: true,
            primaryKey: true,
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        sequelize,
        modelName: 'Modulo',
        freezeTableName: true,
        timestamps: false,
    }
);



// FORMA 2: Usando sequelize.define() - Mais tradicional
/*
const Modulo = sequelize.define('Modulo',
    {
        id: {
            type: DataTypes.INTEGER,
            autoIncrement: true,
            primaryKey: true,
        },
        nome: {
            type: DataTypes.STRING,
            allowNull: false,
        },
    },
    {
        freezeTableName: true,
        timestamps: false,
    }
);

*/

// Definindo associações
Modulo.associate = function(models) {
    // Um módulo tem muitos estudantes
    Modulo.hasMany(models.Student, {
        foreignKey: 'moduloId',
        as: 'students'
    });
};

return Modulo;
};