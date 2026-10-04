import 'dotenv/config';
import { PrismaClient, status, guard_type } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

// --- helpers ---------------------------------------------------------------

/** Build a Date usable for a Postgres TIME column, e.g. t('08:30') */
function t(hhmm: string): Date {
  return new Date(`1970-01-01T${hhmm}:00.000Z`);
}

/** Today (or an offset day) at midnight UTC, for the `guard_date` DATE column */
function dateOffset(days: number): Date {
  const d = new Date();
  d.setUTCHours(0, 0, 0, 0);
  d.setUTCDate(d.getUTCDate() + days);
  return d;
}

const CITY = 'Casablanca'; // <-- change to match the `city` value you test with

// Mon–Fri only: matches the DB check (day_of_week BETWEEN 0 AND 4)
const WEEKDAYS = [0, 1, 2, 3, 4];

// --- seed --------------------------------------------------------------

async function main() {
  // wipe previous test data so the script is safe to re-run
  await prisma.pharmacy_guards.deleteMany({
    where: { pharmacies: { name: { startsWith: 'Pharmacie Test' } } },
  });
  await prisma.pharmacy_standard_hours.deleteMany({
    where: { pharmacies: { name: { startsWith: 'Pharmacie Test' } } },
  });
  await prisma.pharmacies.deleteMany({
    where: { name: { startsWith: 'Pharmacie Test' } },
  });

  // 1. Normal hours: open 08:00-12:30 and 14:30-19:00 every weekday
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Horaires Normales',
      phone: '0600000001',
      city: CITY,
      status: status.accepted,
      pharmacy_standard_hours: {
        create: WEEKDAYS.map((day_of_week) => ({
          day_of_week,
          morning_open: t('08:00'),
          morning_close: t('12:30'),
          evening_open: t('14:30'),
          evening_close: t('19:00'),
        })),
      },
    },
  });

  // 2. Morning only, closed in the afternoon
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Matin Seulement',
      phone: '0600000002',
      city: CITY,
      status: status.accepted,
      pharmacy_standard_hours: {
        create: WEEKDAYS.map((day_of_week) => ({
          day_of_week,
          morning_open: t('09:00'),
          morning_close: t('13:00'),
          evening_open: null,
          evening_close: null,
        })),
      },
    },
  });

  // 3. On day-guard duty today
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Garde Jour',
      phone: '0600000003',
      city: CITY,
      status: status.accepted,
      pharmacy_guards: {
        create: [{ guard_date: dateOffset(0), type: guard_type.JOUR }],
      },
    },
  });

  // 4. On night-guard duty today
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Garde Nuit',
      phone: '0600000004',
      city: CITY,
      status: status.accepted,
      pharmacy_guards: {
        create: [{ guard_date: dateOffset(0), type: guard_type.NUIT }],
      },
    },
  });

  // 5. Open 24h today
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Garde 24h',
      phone: '0600000005',
      city: CITY,
      status: status.accepted,
      pharmacy_guards: {
        create: [{ guard_date: dateOffset(0), type: guard_type.HEURES }],
      },
    },
  });

  // 6. Was on guard yesterday, NOT today — should be excluded from "today" queries
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Garde Hier',
      phone: '0600000006',
      city: CITY,
      status: status.accepted,
      pharmacy_guards: {
        create: [{ guard_date: dateOffset(-1), type: guard_type.JOUR }],
      },
    },
  });

  // 7. Control case: accepted, right city, but no hours and no guard at all
  await prisma.pharmacies.create({
    data: {
      name: 'Pharmacie Test Sans Horaires',
      phone: '0600000007',
      city: CITY,
      status: status.accepted,
    },
  });

  console.log('Seed complete: 7 test pharmacies created for city =', CITY);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });