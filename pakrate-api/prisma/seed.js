const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // Create admin user
  const adminPassword = await bcrypt.hash('admin123', 10);
  const admin = await prisma.user.upsert({
    where: { email: 'admin@pakrate.com' },
    update: {},
    create: {
      email: 'admin@pakrate.com',
      password: adminPassword,
      name: 'Admin User',
      isAdmin: true,
      plan: 'ENTERPRISE',
      aiMessagesLimit: 10000,
      appsLimit: 100,
    },
  });
  console.log('✅ Admin user created:', admin.email);

  // Create demo user
  const demoPassword = await bcrypt.hash('demo123', 10);
  const demo = await prisma.user.upsert({
    where: { email: 'demo@pakrate.com' },
    update: {},
    create: {
      email: 'demo@pakrate.com',
      password: demoPassword,
      name: 'Demo User',
      plan: 'PRO',
      aiMessagesLimit: 1000,
      appsLimit: 10,
    },
  });
  console.log('✅ Demo user created:', demo.email);

  // Create sample app for demo user
  const sampleApp = await prisma.app.upsert({
    where: { 
      id: 'sample-app-001'
    },
    update: {},
    create: {
      id: 'sample-app-001',
      name: 'Sample CRM',
      description: 'A customer relationship management app',
      status: 'DEPLOYED',
      userId: demo.id,
      deployedUrl: 'https://demo.pakrate.com/sample-crm',
      generatedCode: {
        appStructure: {
          name: 'Sample CRM',
          pages: ['Dashboard', 'Contacts', 'Deals', 'Settings'],
          components: ['Header', 'Sidebar', 'DataTable', 'ContactForm']
        },
        dependencies: ['react', 'react-dom', 'tailwindcss']
      },
    },
  });
  console.log('✅ Sample app created:', sampleApp.name);

  // Create activities
  await prisma.activity.createMany({
    data: [
      {
        type: 'USER_LOGIN',
        description: 'Admin logged in',
        userId: admin.id,
      },
      {
        type: 'APP_CREATED',
        description: 'Sample CRM app created',
        userId: demo.id,
        appId: sampleApp.id,
      },
      {
        type: 'APP_DEPLOYED',
        description: 'Sample CRM app deployed',
        userId: demo.id,
        appId: sampleApp.id,
      },
    ],
  });
  console.log('✅ Activities created');

  console.log('🎉 Database seeded successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Seed failed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
