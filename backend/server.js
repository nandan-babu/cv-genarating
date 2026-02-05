const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise');
const puppeteer = require('puppeteer');
const handlebars = require('handlebars');
const fs = require('fs').promises;
const path = require('path');

const app = express();
const PORT = 3001;

app.use(cors());
app.use(bodyParser.json());

// Database connection
const dbConfig = {
  host: 'localhost',
  user: 'root',
  password: '', // Update with your MySQL password
  database: 'cv_generator'
};

let db;

async function initDatabase() {
  try {
    db = await mysql.createConnection(dbConfig);
    console.log('Connected to MySQL database');

    // Create tables if they don't exist
    await createTables();
  } catch (error) {
    console.error('Database connection failed:', error);
  }
}

async function createTables() {
  const createUsersTable = `
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL UNIQUE,
      phone VARCHAR(20),
      professional_summary TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;

  const createWorkExperienceTable = `
    CREATE TABLE IF NOT EXISTS work_experience (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      company VARCHAR(255),
      position VARCHAR(255),
      start_date DATE,
      end_date DATE,
      description TEXT,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `;

  const createEducationTable = `
    CREATE TABLE IF NOT EXISTS education (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      institution VARCHAR(255),
      degree VARCHAR(255),
      start_date DATE,
      end_date DATE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `;

  const createSkillsTable = `
    CREATE TABLE IF NOT EXISTS skills (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      skill_name VARCHAR(255),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `;

  const createCertificationsTable = `
    CREATE TABLE IF NOT EXISTS certifications (
      id INT AUTO_INCREMENT PRIMARY KEY,
      user_id INT,
      name VARCHAR(255),
      issuing_organization VARCHAR(255),
      issue_date DATE,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `;

  await db.execute(createUsersTable);
  await db.execute(createWorkExperienceTable);
  await db.execute(createEducationTable);
  await db.execute(createSkillsTable);
  await db.execute(createCertificationsTable);
}

// API Routes
app.post('/api/users', async (req, res) => {
  try {
    const { name, email, phone, professional_summary, work_experience, education, skills, certifications } = req.body;

    // Insert user
    const [userResult] = await db.execute(
      'INSERT INTO users (name, email, phone, professional_summary) VALUES (?, ?, ?, ?)',
      [name, email, phone, professional_summary]
    );

    const userId = userResult.insertId;

    // Insert work experience
    if (work_experience && work_experience.length > 0) {
      for (const work of work_experience) {
        await db.execute(
          'INSERT INTO work_experience (user_id, company, position, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?)',
          [userId, work.company, work.position, work.start_date, work.end_date, work.description]
        );
      }
    }

    // Insert education
    if (education && education.length > 0) {
      for (const edu of education) {
        await db.execute(
          'INSERT INTO education (user_id, institution, degree, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
          [userId, edu.institution, edu.degree, edu.start_date, edu.end_date]
        );
      }
    }

    // Insert skills
    if (skills && skills.length > 0) {
      for (const skill of skills) {
        await db.execute(
          'INSERT INTO skills (user_id, skill_name) VALUES (?, ?)',
          [userId, skill]
        );
      }
    }

    // Insert certifications
    if (certifications && certifications.length > 0) {
      for (const cert of certifications) {
        await db.execute(
          'INSERT INTO certifications (user_id, name, issuing_organization, issue_date) VALUES (?, ?, ?, ?)',
          [userId, cert.name, cert.issuing_organization, cert.issue_date]
        );
      }
    }

    res.status(201).json({ message: 'User created successfully', userId });
  } catch (error) {
    console.error('Error creating user:', error);
    res.status(500).json({ error: 'Failed to create user' });
  }
});

app.get('/api/users', async (req, res) => {
  try {
    const [users] = await db.execute('SELECT id, name, email, created_at FROM users ORDER BY created_at DESC');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

app.get('/api/users/:id', async (req, res) => {
  try {
    const userId = req.params.id;

    const [users] = await db.execute('SELECT * FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [workExperience] = await db.execute('SELECT * FROM work_experience WHERE user_id = ?', [userId]);
    const [education] = await db.execute('SELECT * FROM education WHERE user_id = ?', [userId]);
    const [skills] = await db.execute('SELECT skill_name FROM skills WHERE user_id = ?', [userId]);
    const [certifications] = await db.execute('SELECT * FROM certifications WHERE user_id = ?', [userId]);

    const user = {
      ...users[0],
      work_experience: workExperience,
      education,
      skills: skills.map(s => s.skill_name),
      certifications
    };

    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ error: 'Failed to fetch user' });
  }
});

app.put('/api/users/:id', async (req, res) => {
  try {
    const { name, email, phone, professional_summary, work_experience, education, skills, certifications } = req.body;

    // Update user
    await db.execute(
      'UPDATE users SET name = ?, email = ?, phone = ?, professional_summary = ? WHERE id = ?',
      [name, email, phone, professional_summary, userId]
    );

    // Delete existing related data
    await db.execute('DELETE FROM work_experience WHERE user_id = ?', [userId]);
    await db.execute('DELETE FROM education WHERE user_id = ?', [userId]);
    await db.execute('DELETE FROM skills WHERE user_id = ?', [userId]);
    await db.execute('DELETE FROM certifications WHERE user_id = ?', [userId]);

    // Insert updated data
    if (work_experience && work_experience.length > 0) {
      for (const work of work_experience) {
        await db.execute(
          'INSERT INTO work_experience (user_id, company, position, start_date, end_date, description) VALUES (?, ?, ?, ?, ?, ?)',
          [userId, work.company, work.position, work.start_date, work.end_date, work.description]
        );
      }
    }

    if (education && education.length > 0) {
      for (const edu of education) {
        await db.execute(
          'INSERT INTO education (user_id, institution, degree, start_date, end_date) VALUES (?, ?, ?, ?, ?)',
          [userId, edu.institution, edu.degree, edu.start_date, edu.end_date]
        );
      }
    }

    if (skills && skills.length > 0) {
      for (const skill of skills) {
        await db.execute(
          'INSERT INTO skills (user_id, skill_name) VALUES (?, ?)',
          [userId, skill]
        );
      }
    }

    if (certifications && certifications.length > 0) {
      for (const cert of certifications) {
        await db.execute(
          'INSERT INTO certifications (user_id, name, issuing_organization, issue_date) VALUES (?, ?, ?, ?)',
          [userId, cert.name, cert.issuing_organization, cert.issue_date]
        );
      }
    }

    res.json({ message: 'User updated successfully' });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ error: 'Failed to update user' });
  }
});

app.get('/api/users/:id/pdf', async (req, res) => {
  try {
    const userId = req.params.id;

    // Get user data
    const [users] = await db.execute('SELECT * FROM users WHERE id = ?', [userId]);
    if (users.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    const [workExperience] = await db.execute('SELECT * FROM work_experience WHERE user_id = ?', [userId]);
    const [education] = await db.execute('SELECT * FROM education WHERE user_id = ?', [userId]);
    const [skills] = await db.execute('SELECT skill_name FROM skills WHERE user_id = ?', [userId]);
    const [certifications] = await db.execute('SELECT * FROM certifications WHERE user_id = ?', [userId]);

    const userData = {
      ...users[0],
      work_experience: workExperience,
      education,
      skills: skills.map(s => s.skill_name),
      certifications
    };

    // Generate PDF
    const pdf = await generatePDF(userData);

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${userData.name}_CV.pdf"`);
    res.send(pdf);
  } catch (error) {
    console.error('Error generating PDF:', error);
    res.status(500).json({ error: 'Failed to generate PDF' });
  }
});

async function generatePDF(userData) {
  const template = `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; margin: 40px; }
        .header { text-align: center; margin-bottom: 30px; }
        .section { margin-bottom: 25px; }
        .section-title { font-size: 18px; font-weight: bold; border-bottom: 2px solid #333; margin-bottom: 10px; }
        .work-item, .edu-item { margin-bottom: 15px; }
        .work-title, .edu-title { font-weight: bold; }
        .work-company, .edu-institution { font-style: italic; }
        .skills { display: flex; flex-wrap: wrap; gap: 10px; }
        .skill { background: #f0f0f0; padding: 5px 10px; border-radius: 5px; }
      </style>
    </head>
    <body>
      <div class="header">
        <h1>{{name}}</h1>
        <p>{{email}} | {{phone}}</p>
      </div>
      
      {{#if professional_summary}}
      <div class="section">
        <div class="section-title">Professional Summary</div>
        <p>{{professional_summary}}</p>
      </div>
      {{/if}}
      
      {{#if workExperience}}
      <div class="section">
        <div class="section-title">Work Experience</div>
        {{#each workExperience}}
        <div class="work-item">
          <div class="work-title">{{position}}</div>
          <div class="work-company">{{company}}</div>
          <div>{{start_date}} - {{end_date}}</div>
          {{#if description}}<p>{{description}}</p>{{/if}}
        </div>
        {{/each}}
      </div>
      {{/if}}
      
      {{#if education}}
      <div class="section">
        <div class="section-title">Education</div>
        {{#each education}}
        <div class="edu-item">
          <div class="edu-title">{{degree}}</div>
          <div class="edu-institution">{{institution}}</div>
          <div>{{start_date}} - {{end_date}}</div>
        </div>
        {{/each}}
      </div>
      {{/if}}
      
      {{#if certifications}}
      <div class="section">
        <div class="section-title">Certifications</div>
        {{#each certifications}}
        <div class="edu-item">
          <div class="edu-title">{{name}}</div>
          <div class="work-company">{{issuing_organization}}</div>
          <div>{{issue_date}}</div>
        </div>
        {{/each}}
      </div>
      {{/if}}
      
      {{#if skills}}
      <div class="section">
        <div class="section-title">Skills</div>
        <div class="skills">
          {{#each skills}}
          <span class="skill">{{this}}</span>
          {{/each}}
        </div>
      </div>
      {{/if}}
    </body>
    </html>
  `;

  const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();

  const compiledTemplate = handlebars.compile(template);
  const html = compiledTemplate(userData);

  await page.setContent(html);
  const pdf = await page.pdf({ format: 'A4' });

  await browser.close();
  return pdf;
}

initDatabase().then(() => {
  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}).catch(err => {
  console.error("Failed to start server:", err);
});