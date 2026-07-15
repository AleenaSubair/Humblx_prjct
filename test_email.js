require('dotenv').config({ override: true });
const nodemailer = require('nodemailer');

const email = process.env.EMAIL_USER;
const pass = process.env.EMAIL_PASS;

console.log('--- Email Debugger ---');
console.log('Email:', email);
console.log('Pass Length:', pass ? pass.length : 0);

async function testGmail() {
  console.log('\nTesting Gmail Service...');
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: email, pass: pass },
    logger: true,
    debug: true
  });

  try {
    await transporter.verify();
    console.log('✅ Gmail Service: SUCCESS!');
  } catch (err) {
    console.error('❌ Gmail Service: FAILED');
    console.error(err.message);
  }
}

async function testSMTP465() {
    console.log('\nTesting SMTP Port 465 (SSL)...');
    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 465,
      secure: true,
      auth: { user: email, pass: pass },
      logger: true,
      debug: true
    });
  
    try {
      await transporter.verify();
      console.log('✅ Port 465: SUCCESS!');
    } catch (err) {
      console.error('❌ Port 465: FAILED');
      console.error(err.message);
    }
  }

async function runTests() {
    if (!email || !pass) {
        console.error('Missing EMAIL_USER or EMAIL_PASS in .env');
        return;
    }
    await testGmail();
    await testSMTP465();
}

runTests();
