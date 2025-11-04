import { Model, Deferrable } from "sequelize";

export default (sequelize, DataTypes) => {

// FORMA 1: Usando Model.init() - Estendendo a classe Model
// class Student extends Model {
//     // Adicione métodos ou propriedades personalizados aqui, se necessário
//     description() {
//         return `${this.name} - ${this.class}`;
//     }
// }

// Student.init(
//     {
//         id: {
//             type: DataTypes.INTEGER,
//             autoIncrement: true,
//             unique: true,
//             primaryKey: true,
//         },
//         name: {
//             type: DataTypes.STRING,
//             allowNull: false,
//             validate: {
//                 len: [5, 20],
//             },
//         },
//         age: {
//             type: DataTypes.INTEGER,
//             allowNull: false
//         },
//         class: {
//             type: DataTypes.STRING,
//             allowNull: false,
//             defaultValue: 'Logica',
//             get() {
//                 const rawValue = this.getDataValue('class');
//                 return rawValue ? rawValue.toUpperCase() : 'null';
//             },
//         },
//         moduloId: {
//             type: DataTypes.INTEGER,
//             allowNull: false,
//             references: {
//                 model: 'Modulo',
//                 key: 'id',
//                 deferrable: Deferrable.INITIALLY_IMMEDIATE
//             }
//         },
//         password: {
//             type: DataTypes.STRING,
//             allowNull: true,
//             set(value) {
//                 this.setDataValue('password', this.name + value);
//             },
//         },
//     },
//     {
//         sequelize,
//         modelName: 'Student',
//         freezeTableName: true,
//         timestamps: false,
//         indexes: [{ unique: true, fields: ['name'] }],
//     }
// );


// FORMA 2: Usando sequelize.define() - Mais tradicional

const Student = sequelize.define('Student',
    {
        id: {
            type: DataTypes.INTEGER, // ou type: DataTypes.UUID, para gerar uuid no id
            //DataTypes.UUIDV4, // para gerar uuid automaticamente
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,
            allowNull: false,
            validate: {
                len: [5, 20],// nome deve ter entre 5 e 10 caracteres
            },
            //field: 'student_name' // para mapear para um nome de coluna diferente,
        },
        age: {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        class: {
            type: DataTypes.STRING,
            allowNull: false,
            defaultValue: 'Logica',
            get() {
                const rawValue = this.getDataValue('class');
                return rawValue ? rawValue.toUpperCase() : 'null';
            },
        },
        moduloId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'Modulo',
                key: 'id',
                deferrable: Deferrable.INITIALLY_IMMEDIATE//força a validação imediata da chave estrangeira
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: true,
            set(value) {
                // Armazenar senhas em texto simples no banco de dados é péssimo.
                // Criptografar o valor com uma função de hash criptográfica apropriada é melhor.
                this.setDataValue('password', this.name + value);
            },
        },
        description: {
            type: DataTypes.VIRTUAL,// campo virtual não armazenado no banco de dados
            get() {
                return `${this.name} - ${this.class}`;
            },
            set(value) {
                throw new Error('Do not try to set the `fullName` value!');
            },
        }
    },
    {
        //por default o sequelize usa o nome do modelo no plural como nome da tabela
        freezeTableName: true, //impede que o sequelize pluralize o nome da tabela
        // tableName: 'Employees',//se precisar fazer referência a uma tabela com nome diferente do modelo
        timestamps: false, // cria os campos createdAt e updatedAt automaticamente
        //Usar `unique: true` em um atributo acima é exatamente o mesmo que criar o índice nas opções do modelo:
        indexes: [{ unique: true, fields: ['name'] }],
    }
);



// Definindo associações
Student.associate = function(models) {
    // Um estudante pertence a um módulo
    Student.belongsTo(models.Modulo, {
        foreignKey: 'moduloId',
        as: 'modulo'
    });
    
    // Um estudante tem muitas disciplinas (através da tabela intermediária)
    Student.belongsToMany(models.Disciplina, {
        through: models.StudentDisciplina,
        foreignKey: 'studentId',
        otherKey: 'disciplinaId',
        as: 'disciplinas'
    });
};

return Student;
};