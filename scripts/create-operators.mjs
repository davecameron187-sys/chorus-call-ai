import mysql from 'mysql2/promise';
import dotenv from 'dotenv';

dotenv.config();

const DATABASE_URL = process.env.DATABASE_URL;

if (!DATABASE_URL) {
  console.error('DATABASE_URL environment variable is not set');
  process.exit(1);
}

// Parse MySQL connection string
const url = new URL(DATABASE_URL);
const config = {
  host: url.hostname,
  user: url.username,
  password: url.password,
  database: url.pathname.slice(1),
  port: url.port || 3306,
  ssl: {},
};

const operators = [
  {
    name: 'Graham',
    email: 'graham@chorusai.demo',
    openId: 'operator-graham-001',
  },
  {
    name: 'Judith',
    email: 'judith@chorusai.demo',
    openId: 'operator-judith-001',
  },
  {
    name: 'Irene',
    email: 'irene@chorusai.demo',
    openId: 'operator-irene-001',
  },
  {
    name: 'Denae',
    email: 'denae@chorusai.demo',
    openId: 'operator-denae-001',
  },
];

async function createOperators() {
  let connection;
  try {
    connection = await mysql.createConnection(config);
    console.log('Connected to database');

    for (const operator of operators) {
      try {
        // Insert or update operator
        const query = `
          INSERT INTO users (openId, name, email, loginMethod, role, lastSignedIn)
          VALUES (?, ?, ?, ?, ?, NOW())
          ON DUPLICATE KEY UPDATE
            name = VALUES(name),
            email = VALUES(email),
            lastSignedIn = NOW()
        `;
        
        await connection.execute(query, [
          operator.openId,
          operator.name,
          operator.email,
          'demo',
          'user',
        ]);

        console.log(`✓ Created/updated operator: ${operator.name} (${operator.email})`);
      } catch (error) {
        console.error(`✗ Failed to create operator ${operator.name}:`, error.message);
      }
    }

    console.log('\nOperator accounts created successfully!');
    console.log('\nOperator Details:');
    operators.forEach(op => {
      console.log(`- ${op.name}: ${op.email} (OpenID: ${op.openId})`);
    });

  } catch (error) {
    console.error('Database connection error:', error);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

createOperators();
