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
// Esta é a forma clássica de definir modelos no Sequelize

const Student = sequelize.define('Student',
    {
        // Definição dos campos da tabela
        id: {
            type: DataTypes.INTEGER, // ou type: DataTypes.UUID, para gerar uuid no id
            //DataTypes.UUIDV4, // para gerar uuid automaticamente
            autoIncrement: true,
            primaryKey: true,
        },
        name: {
            type: DataTypes.STRING,           // Texto (VARCHAR no banco)
            allowNull: false,                 // Campo obrigatório (NOT NULL)
            validate: {
                len: [5, 10],                 // Validação: nome deve ter entre 5-10 caracteres
            },
            // field: 'student_name'         // Opcional: mapear para nome diferente no banco
        },
        age: {
            type: DataTypes.INTEGER,          // Número inteiro
            allowNull: false                  // Campo obrigatório
        },
        class: {
            type: DataTypes.STRING,           // Texto
            allowNull: false,                 // Obrigatório
            defaultValue: 'Logica',           // Valor padrão se não informado
            // Getter personalizado - executa ao buscar dados
            get() {
                const rawValue = this.getDataValue('class');
                return rawValue ? rawValue.toUpperCase() : 'null';  // Retorna sempre em maiúsculo
            },
        },
        moduloId: {
            type: DataTypes.INTEGER,          // Chave estrangeira para tabela Modulo
            allowNull: false,                 // Obrigatório - todo student deve ter um módulo
            references: {
                model: 'Modulo',              // Referencia a tabela Modulo
                key: 'id',                    // Referencia o campo id da tabela Modulo
                deferrable: Deferrable.INITIALLY_IMMEDIATE  // Validação imediata da FK
            }
        },
        password: {
            type: DataTypes.STRING,
            allowNull: true,                  // Campo opcional
            // Setter personalizado - executa ao salvar dados
            set(value) {
                // AVISO: Exemplo didático! Em produção use bcrypt ou similar
                this.setDataValue('password', this.name + value);  // Concatena nome + senha
            },
        },
        description: {
            type: DataTypes.VIRTUAL,          // Campo virtual - não existe no banco
            // Getter para campo virtual - calcula valor dinamicamente
            get() {
                return `${this.name} - ${this.class}`;    // Retorna "Nome - Classe"
            },
            // Setter para campo virtual - bloqueia alterações
            set(value) {
                throw new Error('Do not try to set the `description` value!');
            },
        }
    },
    // Opções do modelo
    {
        // Por padrão Sequelize pluraliza nomes: Student -> Students
        freezeTableName: true,            // Mantém nome exato: Student
        // tableName: 'custom_name',      // Nome personalizado da tabela
        timestamps: false,                // true = cria createdAt/updatedAt automaticamente
        // Índices para otimizar consultas
        indexes: [{ 
            unique: true,                 // Índice único
            fields: ['name']              // No campo name (não pode repetir)
        }],
    }
);



// Definindo relacionamentos entre tabelas
Student.associate = function(models) {
    
    // RELACIONAMENTO 1:N (belongsTo)
    // Um estudante pertence a um módulo (vários students -> 1 modulo)
    Student.belongsTo(models.Modulo, {
        foreignKey: 'moduloId',           // Campo que conecta as tabelas
        as: 'modulo'                     // Alias para usar em includes: student.modulo
    });
    
    // RELACIONAMENTO N:N (belongsToMany) 
    // Um estudante tem muitas disciplinas E uma disciplina tem muitos estudantes
    Student.belongsToMany(models.Disciplina, {
        through: models.StudentDisciplina,  // Tabela intermediária (junction table)
        foreignKey: 'studentId',            // FK desta tabela na intermediária
        otherKey: 'disciplinaId',           // FK da outra tabela na intermediária
        as: 'disciplinas'
    });
};

return Student;
};