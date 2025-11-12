# Funções de Agregação e Consulta no Sequelize

## 1. Operadores de Comparação (Sequelize.Op)

### 1.1. Operadores de Igualdade e Desigualdade
```javascript
const { Op } = db.Sequelize;

// eq - Equal (=)
await Student.findAll({ where: { age: { [Op.eq]: 20 } } });

// ne - Not Equal (!=)
await Student.findAll({ where: { age: { [Op.ne]: 20 } } });

// is - IS (para valores NULL)
await Student.findAll({ where: { moduleId: { [Op.is]: null } } });

// not - NOT
await Student.findAll({ where: { age: { [Op.not]: 20 } } });
```

### 1.2. Operadores de Comparação Numérica
```javascript
// gt - Greater Than (>)
await Student.findAll({ where: { age: { [Op.gt]: 18 } } });

// gte - Greater Than or Equal (>=)
await Student.findAll({ where: { age: { [Op.gte]: 18 } } });

// lt - Less Than (<)
await Student.findAll({ where: { age: { [Op.lt]: 25 } } });

// lte - Less Than or Equal (<=)
await Student.findAll({ where: { age: { [Op.lte]: 25 } } });

// between - BETWEEN
await Student.findAll({ where: { age: { [Op.between]: [18, 25] } } });

// notBetween - NOT BETWEEN
await Student.findAll({ where: { age: { [Op.notBetween]: [18, 25] } } });
```

### 1.3. Operadores de Array/Lista
```javascript
// in - IN
await Student.findAll({ where: { id: { [Op.in]: [1, 2, 3] } } });

// notIn - NOT IN
await Student.findAll({ where: { id: { [Op.notIn]: [1, 2, 3] } } });
```

### 1.4. Operadores de Texto
```javascript
// like - LIKE (case-sensitive)
await Student.findAll({ where: { name: { [Op.like]: 'Carlos%' } } });

// notLike - NOT LIKE
await Student.findAll({ where: { name: { [Op.notLike]: 'Carlos%' } } });

// iLike - ILIKE (case-insensitive, apenas PostgreSQL)
await Student.findAll({ where: { name: { [Op.iLike]: 'carlos%' } } });

// notILike - NOT ILIKE
await Student.findAll({ where: { name: { [Op.notILike]: 'carlos%' } } });

// startsWith - Começa com
await Student.findAll({ where: { name: { [Op.startsWith]: 'Carlos' } } });

// endsWith - Termina com
await Student.findAll({ where: { name: { [Op.endsWith]: 'Silva' } } });

// substring - Contém
await Student.findAll({ where: { name: { [Op.substring]: 'Silva' } } });
```

### 1.5. Operadores Lógicos
```javascript
// and - AND
await Student.findAll({
    where: {
        [Op.and]: [
            { age: { [Op.gte]: 18 } },
            { moduleId: 1 }
        ]
    }
});

// or - OR
await Student.findAll({
    where: {
        [Op.or]: [
            { age: { [Op.lt]: 18 } },
            { age: { [Op.gt]: 25 } }
        ]
    }
});
```

### 1.6. Operadores de Range
```javascript
// overlap - Range overlaps (PostgreSQL range types)
await Student.findAll({ where: { range: { [Op.overlap]: [1, 10] } } });

// contains - Range contains (PostgreSQL range types)
await Student.findAll({ where: { range: { [Op.contains]: [1, 2] } } });

// contained - Range contained by (PostgreSQL range types)
await Student.findAll({ where: { range: { [Op.contained]: [1, 10] } } });
```

### 1.7. Operadores Especiais
```javascript
// any - ANY (PostgreSQL arrays)
await Student.findAll({ where: { tags: { [Op.any]: ['tag1', 'tag2'] } } });

// all - ALL
await Student.findAll({ where: { score: { [Op.all]: [8, 9, 10] } } });

// col - Compara com outra coluna
await Student.findAll({ where: { age: { [Op.gt]: db.Sequelize.col('moduleId') } } });
```

---

## 2. Funções de Agregação Básicas

### 2.1. count()
Conta o número de registros.

```javascript
// Contar todos os registros
const totalStudents = await Student.count();
console.log(`Total de estudantes: ${totalStudents}`);

// Contar com condição
const adults = await Student.count({
    where: { age: { [Op.gte]: 18 } }
});
console.log(`Estudantes adultos: ${adults}`);

// Contar por grupo
const studentsPerModule = await Student.count({
    attributes: ['moduleId'],
    group: ['moduleId']
});
console.log('Estudantes por módulo:', studentsPerModule);

// Contar valores distintos
const distinctModules = await Student.count({
    distinct: true,
    col: 'moduleId'
});
console.log(`Módulos distintos: ${distinctModules}`);
```

### 2.2. max()
Retorna o maior valor de uma coluna.

```javascript
// Maior idade
const maxAge = await Student.max('age');
console.log(`Maior idade: ${maxAge}`);

// Maior nota com condição
const maxScore = await StudentDiscipline.max('score', {
    where: { studentId: 1 }
});
console.log(`Maior nota do estudante 1: ${maxScore}`);
```

### 2.3. min()
Retorna o menor valor de uma coluna.

```javascript
// Menor idade
const minAge = await Student.min('age');
console.log(`Menor idade: ${minAge}`);

// Menor nota
const minScore = await StudentDiscipline.min('score');
console.log(`Menor nota: ${minScore}`);

// Menor nota com condição
const minScoreFiltered = await StudentDiscipline.min('score', {
    where: { disciplineId: 1 }
});
```

### 2.4. sum()
Soma valores de uma coluna.

```javascript
// Soma total das notas
const totalScore = await StudentDiscipline.sum('score');
console.log(`Soma total de notas: ${totalScore}`);

// Soma com condição
const studentTotalScore = await StudentDiscipline.sum('score', {
    where: { studentId: 1 }
});
console.log(`Total de notas do estudante 1: ${studentTotalScore}`);

// Soma com filtro complexo
const totalHighScores = await StudentDiscipline.sum('score', {
    where: { 
        score: { [Op.gte]: 8.0 },
        studentId: 1
    }
});
```

---

## 3. Funções SQL com Sequelize.fn()

### 3.1. AVG - Média
```javascript
const { fn, col } = db.Sequelize;

// Média de notas
const avgScore = await StudentDiscipline.findOne({
    attributes: [[fn('AVG', col('score')), 'averageScore']]
});
console.log(`Média geral: ${avgScore.get('averageScore')}`);

// Média por estudante
const avgByStudent = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('AVG', col('score')), 'averageScore']
    ],
    group: ['studentId']
});

// Média com condição
const avgHighScores = await StudentDiscipline.findOne({
    attributes: [[fn('AVG', col('score')), 'averageScore']],
    where: { score: { [Op.gte]: 7.0 } }
});
```

### 3.2. COUNT com fn()
```javascript
// Contar disciplinas por estudante
const disciplineCount = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('COUNT', col('disciplineId')), 'totalDisciplines']
    ],
    group: ['studentId']
});

// Contar valores distintos
const uniqueStudents = await StudentDiscipline.findAll({
    attributes: [
        [fn('COUNT', fn('DISTINCT', col('studentId'))), 'uniqueStudents']
    ]
});
```

### 3.3. SUM com fn()
```javascript
// Soma de notas por estudante
const scoreSum = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('SUM', col('score')), 'totalScore']
    ],
    group: ['studentId']
});

// Soma condicional (CASE WHEN)
const conditionalSum = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('SUM', fn('CASE', 
            fn('WHEN', col('score'), '>=', 7), 'THEN', col('score'),
            'ELSE', 0,
            'END'
        )), 'approvedScores']
    ],
    group: ['studentId']
});
```

### 3.4. MAX/MIN com fn()
```javascript
// Maior e menor nota por estudante
const scoreRange = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('MAX', col('score')), 'highestScore'],
        [fn('MIN', col('score')), 'lowestScore']
    ],
    group: ['studentId']
});
```

### 3.5. DISTINCT
```javascript
// Contar estudantes únicos
const uniqueStudents = await StudentDiscipline.findAll({
    attributes: [[fn('COUNT', fn('DISTINCT', col('studentId'))), 'uniqueStudents']]
});

// Listar valores distintos
const distinctModules = await Student.findAll({
    attributes: [[fn('DISTINCT', col('moduleId')), 'moduleId']]
});
```

### 3.6. CONCAT
```javascript
// Concatenar nome e idade
const studentInfo = await Student.findAll({
    attributes: [
        'id',
        [fn('CONCAT', col('name'), ' - ', col('age'), ' anos'), 'fullInfo']
    ]
});

// Concatenar múltiplos campos
const detailedInfo = await Student.findAll({
    attributes: [
        [fn('CONCAT', 
            col('name'), 
            ' (', 
            col('age'), 
            ' anos) - Módulo ', 
            col('moduleId')
        ), 'description']
    ]
});
```

### 3.7. UPPER/LOWER
```javascript
// Nome em maiúsculo
const upperNames = await Student.findAll({
    attributes: [
        'id',
        [fn('UPPER', col('name')), 'upperName']
    ]
});

// Nome em minúsculo
const lowerNames = await Student.findAll({
    attributes: [
        'id',
        [fn('LOWER', col('name')), 'lowerName']
    ]
});

// Buscar case-insensitive
const students = await Student.findAll({
    where: db.sequelize.where(
        fn('LOWER', col('name')),
        'carlos silva'
    )
});
```

### 3.8. COALESCE
```javascript
// Retorna o primeiro valor não-nulo
const studentsWithDefault = await Student.findAll({
    attributes: [
        'id',
        'name',
        [fn('COALESCE', col('moduleId'), 0), 'moduleId']
    ]
});

// Múltiplos valores de fallback
const withMultipleFallbacks = await Student.findAll({
    attributes: [
        [fn('COALESCE', col('email'), col('phone'), 'N/A'), 'contact']
    ]
});
```

### 3.9. ROUND
```javascript
// Arredondar notas
const roundedScores = await StudentDiscipline.findAll({
    attributes: [
        'id',
        'score',
        [fn('ROUND', col('score'), 1), 'roundedScore']
    ]
});

// Arredondar média
const avgRounded = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('ROUND', fn('AVG', col('score')), 2), 'averageScore']
    ],
    group: ['studentId']
});
```

### 3.10. LENGTH
```javascript
// Comprimento de string
const nameLength = await Student.findAll({
    attributes: [
        'name',
        [fn('LENGTH', col('name')), 'nameLength']
    ]
});

// Filtrar por comprimento
const longNames = await Student.findAll({
    where: db.sequelize.where(fn('LENGTH', col('name')), Op.gt, 10)
});
```

---

## 4. Funções de Data e Hora

### 4.1. NOW/CURRENT_TIMESTAMP
```javascript
// Data atual
const students = await Student.findAll({
    attributes: [
        'id',
        'name',
        [fn('NOW'), 'currentTimestamp']
    ]
});

// Registros criados hoje
const today = await Student.findAll({
    where: db.sequelize.where(
        fn('DATE', col('createdAt')),
        fn('DATE', fn('NOW'))
    )
});
```

### 4.2. DATE/YEAR/MONTH/DAY
```javascript
// Extrair partes da data
const dates = await Student.findAll({
    attributes: [
        'id',
        'name',
        [fn('YEAR', col('createdAt')), 'year'],
        [fn('MONTH', col('createdAt')), 'month'],
        [fn('DAY', col('createdAt')), 'day']
    ]
});

// Agrupar por mês
const studentsByMonth = await Student.findAll({
    attributes: [
        [fn('MONTH', col('createdAt')), 'month'],
        [fn('COUNT', col('id')), 'total']
    ],
    group: [fn('MONTH', col('createdAt'))]
});
```

### 4.3. DATEADD/DATEDIFF
```javascript
// Adicionar dias (PostgreSQL)
const futureDate = await Student.findAll({
    attributes: [
        'name',
        [fn('DATE_ADD', col('createdAt'), fn('INTERVAL', '7 days')), 'nextWeek']
    ]
});

// Diferença entre datas
const daysSince = await Student.findAll({
    attributes: [
        'name',
        [fn('DATEDIFF', fn('NOW'), col('createdAt')), 'daysSinceCreation']
    ]
});
```

---

## 5. Consultas Complexas com Agregação

### 5.1. Relatório Completo por Estudante
```javascript
const studentReport = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('COUNT', col('disciplineId')), 'totalDisciplines'],
        [fn('AVG', col('score')), 'averageScore'],
        [fn('MAX', col('score')), 'highestScore'],
        [fn('MIN', col('score')), 'lowestScore'],
        [fn('SUM', col('score')), 'totalScore']
    ],
    group: ['studentId'],
    having: db.sequelize.where(fn('AVG', col('score')), Op.gte, 7.0),
    order: [[fn('AVG', col('score')), 'DESC']]
});

console.log('Relatório completo:', JSON.stringify(studentReport, null, 2));
```

### 5.2. Top 5 Estudantes com Melhores Médias
```javascript
const topStudents = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('AVG', col('score')), 'averageScore'],
        [fn('COUNT', col('disciplineId')), 'totalDisciplines']
    ],
    group: ['studentId'],
    order: [[fn('AVG', col('score')), 'DESC']],
    limit: 5,
    having: db.sequelize.where(fn('COUNT', col('disciplineId')), Op.gte, 3)
});

console.log('Top 5 estudantes:', JSON.stringify(topStudents, null, 2));
```

### 5.3. Estudantes com Include e Agregação
```javascript
const studentsWithStats = await Student.findAll({
    attributes: [
        'id',
        'name',
        'age',
        [fn('COUNT', col('disciplines.id')), 'totalDisciplines'],
        [fn('AVG', col('disciplines->StudentDiscipline.score')), 'averageScore'],
        [fn('MAX', col('disciplines->StudentDiscipline.score')), 'highestScore']
    ],
    include: [{
        model: Discipline,
        as: 'disciplines',
        attributes: [],
        through: { attributes: [] }
    }],
    group: ['Student.id'],
    subQuery: false
});

console.log('Estudantes com estatísticas:', JSON.stringify(studentsWithStats, null, 2));
```

### 5.4. Classificação por Quartis
```javascript
// Dividir estudantes em quartis por nota média
const studentQuartiles = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('AVG', col('score')), 'averageScore'],
        [fn('NTILE', 4, 'OVER', {
            order: [[fn('AVG', col('score')), 'DESC']]
        }), 'quartile']
    ],
    group: ['studentId']
});
```

### 5.5. Análise Comparativa entre Estudantes e Média Geral
```javascript
const comparativeAnalysis = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('AVG', col('score')), 'studentAverage'],
        [fn('AVG', fn('AVG', col('score')), 'OVER', {}), 'generalAverage']
    ],
    group: ['studentId']
});
```

---

## 6. Subconsultas e Queries Avançadas

### 6.1. Subconsulta com IN
```javascript
// Estudantes que têm notas acima de 8
const highAchievers = await Student.findAll({
    where: {
        id: {
            [Op.in]: db.sequelize.literal(
                `(SELECT DISTINCT studentId FROM StudentDiscipline WHERE score > 8.0)`
            )
        }
    }
});
```

### 6.2. EXISTS
```javascript
// Estudantes que têm pelo menos uma disciplina
const studentsWithDisciplines = await Student.findAll({
    where: db.sequelize.literal(
        `EXISTS (SELECT 1 FROM StudentDiscipline WHERE StudentDiscipline.studentId = Student.id)`
    )
});
```

### 6.3. CASE WHEN
```javascript
// Classificar estudantes por desempenho
const studentPerformance = await StudentDiscipline.findAll({
    attributes: [
        'studentId',
        [fn('AVG', col('score')), 'averageScore'],
        [db.sequelize.literal(`
            CASE 
                WHEN AVG(score) >= 9 THEN 'Excelente'
                WHEN AVG(score) >= 7 THEN 'Bom'
                WHEN AVG(score) >= 5 THEN 'Regular'
                ELSE 'Insuficiente'
            END
        `), 'performance']
    ],
    group: ['studentId']
});
```

---

## 7. Exemplos Práticos Completos

### 7.1. Dashboard de Estudante
```javascript
const studentDashboard = async (studentId) => {
    const dashboard = await Student.findOne({
        where: { id: studentId },
        attributes: [
            'id',
            'name',
            'age',
            [fn('COUNT', col('disciplines.id')), 'totalDisciplines'],
            [fn('AVG', col('disciplines->StudentDiscipline.score')), 'averageScore'],
            [fn('MAX', col('disciplines->StudentDiscipline.score')), 'highestScore'],
            [fn('MIN', col('disciplines->StudentDiscipline.score')), 'lowestScore'],
            [fn('SUM', col('disciplines->StudentDiscipline.score')), 'totalPoints']
        ],
        include: [{
            model: Discipline,
            as: 'disciplines',
            attributes: [],
            through: { attributes: [] }
        }, {
            model: Module,
            as: 'module',
            attributes: ['name']
        }],
        group: ['Student.id', 'module.id'],
        subQuery: false
    });

    return dashboard;
};
```

### 7.2. Ranking de Disciplinas
```javascript
const disciplineRanking = async () => {
    const ranking = await Discipline.findAll({
        attributes: [
            'id',
            'name',
            [fn('COUNT', col('students.id')), 'totalStudents'],
            [fn('AVG', col('students->StudentDiscipline.score')), 'averageScore'],
            [fn('MAX', col('students->StudentDiscipline.score')), 'topScore']
        ],
        include: [{
            model: Student,
            as: 'students',
            attributes: [],
            through: { attributes: [] }
        }],
        group: ['Discipline.id'],
        order: [[fn('AVG', col('students->StudentDiscipline.score')), 'DESC']],
        subQuery: false
    });

    return ranking;
};
```

### 7.3. Relatório de Aprovação
```javascript
const approvalReport = async (minimumScore = 7.0) => {
    const report = await StudentDiscipline.findAll({
        attributes: [
            'disciplineId',
            [db.sequelize.literal(`COUNT(CASE WHEN score >= ${minimumScore} THEN 1 END)`), 'approved'],
            [db.sequelize.literal(`COUNT(CASE WHEN score < ${minimumScore} THEN 1 END)`), 'failed'],
            [fn('COUNT', col('id')), 'total'],
            [db.sequelize.literal(`ROUND(COUNT(CASE WHEN score >= ${minimumScore} THEN 1 END) * 100.0 / COUNT(id), 2)`), 'approvalRate']
        ],
        group: ['disciplineId']
    });

    return report;
};
```

---

## 8. Otimização e Boas Práticas

### 8.1. Índices
- Crie índices nas colunas usadas em `WHERE`, `JOIN`, `GROUP BY` e `ORDER BY`
- Use índices compostos para queries que filtram por múltiplas colunas

### 8.2. Evite N+1 Queries
```javascript
// ❌ Ruim - N+1 queries
const students = await Student.findAll();
for (const student of students) {
    const disciplines = await student.getDisciplines();
}

// ✅ Bom - Uma única query com include
const students = await Student.findAll({
    include: [{
        model: Discipline,
        as: 'disciplines'
    }]
});
```

### 8.3. Use `raw: true` para Dados Simples
```javascript
// Quando não precisa de métodos de instância
const students = await Student.findAll({
    raw: true,
    attributes: ['id', 'name']
});
```

### 8.4. Limite Resultados
```javascript
// Use limit e offset para paginação
const students = await Student.findAll({
    limit: 10,
    offset: 20,
    order: [['name', 'ASC']]
});
```

### 8.5. Projete Apenas Colunas Necessárias
```javascript
// ❌ Ruim - busca todas as colunas
const students = await Student.findAll();

// ✅ Bom - busca apenas o necessário
const students = await Student.findAll({
    attributes: ['id', 'name', 'age']
});
```

### 8.6. Use Transações para Operações Múltiplas
```javascript
const t = await db.sequelize.transaction();

try {
    await Student.create({ name: 'João', age: 20 }, { transaction: t });
    await StudentDiscipline.create({ studentId: 1, disciplineId: 1 }, { transaction: t });
    
    await t.commit();
} catch (error) {
    await t.rollback();
    throw error;
}
```

### 8.7. Use `findAndCountAll` para Paginação
```javascript
const { count, rows } = await Student.findAndCountAll({
    limit: 10,
    offset: 0,
    where: { age: { [Op.gte]: 18 } }
});

console.log(`Total: ${count}, Página: ${rows.length}`);
```

---

## 9. Métodos Úteis de Consulta

### 9.1. findOne vs findByPk
```javascript
// Buscar por chave primária (mais rápido)
const student = await Student.findByPk(1);

// Buscar com condição
const student = await Student.findOne({ where: { name: 'Carlos Silva' } });
```

### 9.2. findOrCreate
```javascript
// Buscar ou criar se não existir
const [student, created] = await Student.findOrCreate({
    where: { name: 'João Silva' },
    defaults: { age: 20, moduleId: 1, password: 'senha123' }
});

console.log(created); // true se criou, false se encontrou
```

### 9.3. findAndCountAll
```javascript
// Buscar e contar (útil para paginação)
const { count, rows } = await Student.findAndCountAll({
    where: { age: { [Op.gte]: 18 } },
    limit: 10,
    offset: 0
});
```

### 9.4. upsert
```javascript
// Inserir ou atualizar
await Student.upsert({
    id: 1,
    name: 'Carlos Silva',
    age: 22
});
```

### 9.5. increment/decrement
```javascript
// Incrementar idade em 1
await Student.increment('age', { where: { id: 1 } });

// Incrementar múltiplos campos
await Student.increment({ age: 1, moduleId: 1 }, { where: { id: 1 } });

// Decrementar
await Student.decrement('age', { where: { id: 1 } });
```

### 9.6. bulkCreate com updateOnDuplicate
```javascript
// Criar em massa com atualização em caso de duplicata
await Student.bulkCreate([
    { id: 1, name: 'Carlos', age: 21 },
    { id: 2, name: 'João', age: 22 }
], {
    updateOnDuplicate: ['name', 'age']
});
```

---

## 10. Validações e Hooks

### 10.1. Validações Customizadas
```javascript
const Student = sequelize.define('Student', {
    age: {
        type: DataTypes.INTEGER,
        validate: {
            min: 18,
            max: 100,
            isEven(value) {
                if (value % 2 !== 0) {
                    throw new Error('Idade deve ser par');
                }
            }
        }
    }
});
```

### 10.2. Hooks (Lifecycle Events)
```javascript
Student.beforeCreate((student, options) => {
    student.name = student.name.toUpperCase();
});

Student.afterCreate((student, options) => {
    console.log(`Estudante ${student.name} criado!`);
});

Student.beforeUpdate((student, options) => {
    console.log('Atualizando estudante...');
});

Student.afterDestroy((student, options) => {
    console.log(`Estudante ${student.name} removido`);
});
```

---

## 11. Raw Queries

### 11.1. Query SQL Direta
```javascript
const [results, metadata] = await db.sequelize.query(
    'SELECT * FROM Student WHERE age > :age',
    {
        replacements: { age: 18 },
        type: db.Sequelize.QueryTypes.SELECT
    }
);
```

### 11.2. Query com Bind Parameters
```javascript
const [results, metadata] = await db.sequelize.query(
    'SELECT * FROM Student WHERE age > $1 AND moduleId = $2',
    {
        bind: [18, 1],
        type: db.Sequelize.QueryTypes.SELECT
    }
);
```

---

## 12. Relacionamentos e Associações

### 12.1. Eager Loading (Include)
```javascript
// Carregar relacionamentos
const student = await Student.findOne({
    where: { id: 1 },
    include: [
        { model: Module, as: 'module' },
        { model: Discipline, as: 'disciplines' }
    ]
});
```

### 12.2. Lazy Loading
```javascript
const student = await Student.findByPk(1);

// Carregar relacionamento depois
const module = await student.getModule();
const disciplines = await student.getDisciplines();
```

### 12.3. Métodos de Associação
```javascript
// Para belongsToMany
await student.addDiscipline(discipline);
await student.addDisciplines([discipline1, discipline2]);
await student.removeDiscipline(discipline);
await student.setDisciplines([discipline1, discipline2]);
const disciplines = await student.getDisciplines();
const hasDiscipline = await student.hasDiscipline(discipline);

// Para belongsTo
await student.setModule(module);
const module = await student.getModule();

// Para hasMany
await module.addStudent(student);
await module.removeStudent(student);
const students = await module.getStudents();
```
