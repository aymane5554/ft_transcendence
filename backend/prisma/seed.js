
import { prisma } from "../lib/prisma.js";
import { Prisma } from "../generated/prisma/index.js";
import bcrypt from "bcrypt";

const hashPassword = (password) => bcrypt.hashSync(password, 10);

const time = (value) => new Date(`1970-01-01T${value}:00`);

const pharmacies = [
    {
        name: "Pharmacie Centrale",
        phone: "0522200001",
        city: "Casablanca",
        region: "Casablanca-Settat",
        status: 'accepted',
        latitude: new Prisma.Decimal("33.573100"),
        longitude: new Prisma.Decimal("-7.589800"),
        views: 120,

        pharmacy_standard_hours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("14:30"),
                    evening_close: time("19:30"),
                },
                {
                    day_of_week: 1,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("14:30"),
                    evening_close: time("19:30"),
                },
                {
                    day_of_week: 2,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("14:30"),
                    evening_close: time("19:30"),
                },
                {
                    day_of_week: 3,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("14:30"),
                    evening_close: time("19:30"),
                },
                {
                    day_of_week: 4,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("14:30"),
                    evening_close: time("19:30"),
                },
            ],
        },
    },

    {
        name: "Pharmacie Al Amal",
        phone: "0522200002",
        city: "Casablanca",
        region: "Casablanca-Settat",
        latitude: new Prisma.Decimal("33.595000"),
        status: 'accepted',
        longitude: new Prisma.Decimal("-7.615000"),
        views: 85,

        pharmacy_standard_hours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
            ],
        },
    },

    {
        name: "Pharmacie Ibn Sina",
        phone: "0524400001",
        city: "Rabat",
        region: "Rabat-Salé-Kénitra",
        latitude: new Prisma.Decimal("33.971600"),
        longitude: new Prisma.Decimal("-6.849800"),
        status: 'accepted',
        views: 210,

        pharmacy_standard_hours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: time("08:00"),
                    morning_close: time("13:00"),
                    evening_open: time("14:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: time("08:00"),
                    morning_close: time("13:00"),
                    evening_open: time("14:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: time("08:00"),
                    morning_close: time("13:00"),
                    evening_open: time("14:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: time("08:00"),
                    morning_close: time("13:00"),
                    evening_open: time("14:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: time("08:00"),
                    morning_close: time("13:00"),
                    evening_open: time("14:00"),
                    evening_close: time("20:00"),
                },
            ],
        },
    },

    {
        name: "Pharmacie Atlas",
        phone: "0524400002",
        city: "Marrakech",
        region: "Marrakech-Safi",
        status: 'accepted',
        latitude: new Prisma.Decimal("31.629500"),
        longitude: new Prisma.Decimal("-7.981100"),
        views: 64,

        pharmacy_standard_hours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: time("08:30"),
                    morning_close: time("12:30"),
                    evening_open: time("15:00"),
                    evening_close: time("20:00"),
                },
            ],
        },
    },

    {
        name: "Pharmacie Al Wifaq",
        phone: "0524500001",
        city: "Beni Mellal",
        status: 'accepted',
        region: "Béni Mellal-Khénifra",
        latitude: new Prisma.Decimal("32.337300"),
        longitude: new Prisma.Decimal("-6.349800"),
        views: 43,

        pharmacy_standard_hours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("19:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("19:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("19:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("19:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: time("09:00"),
                    morning_close: time("13:00"),
                    evening_open: time("15:00"),
                    evening_close: time("19:00"),
                },
            ],
        },
    },
];

const users = [
    {
        first_name: "Pharmacy",
        last_name: "Owner",
        phone: "0611111111",
        email: "pharmacy@test.com",
        password: hashPassword("Pharmacy123!"),
        role: "pharmacy",
    },
    {
        first_name: "Test",
        last_name: "Client",
        phone: "0622222222",
        email: "client@test.com",
        password: hashPassword("Client123!"),
        role: "client",
    },
    {
        first_name: "Test",
        last_name: "pharmacy2",
        phone: "0622222232",
        email: "pharmacy2@test.com",
        password: hashPassword("Pharmacy123!"),
        role: "pharmacy",
    }
];

async function seedUsers() {
    const seededUsers = {};

    for (const user of users) {
        const existingUser = await prisma.users.findUnique({
            where: {
                email: user.email,
            },
        });

        if (existingUser) {
            console.log(`User already exists: ${user.email}`);
            seededUsers[user.email] = existingUser;
            continue;
        }

        const createdUser = await prisma.users.create({
            data: user,
        });

        console.log(
            `Created ${createdUser.role} user: ${createdUser.email}`,
        );

        seededUsers[user.email] = createdUser;
    }

    return seededUsers;
}

async function seedPharmacies(pharmacyUser) {
    const existingPharmacies = await prisma.pharmacies.count();

    if (existingPharmacies > 0) {
        console.log(
            `Pharmacies already exist: ${existingPharmacies}. Skipping pharmacy seed.`,
        );
        return;
    }

    for (let i = 0; i < pharmacies.length; i++) {
        const pharmacy = pharmacies[i];

        const data = {
            ...pharmacy,
        };

        // Link the pharmacy account to the first pharmacy.
        if (i === 0 && pharmacyUser) {
            data.user_id = pharmacyUser.user_id;
        }

        await prisma.pharmacies.create({
            data,
        });
    }

    console.log(`Created ${pharmacies.length} pharmacies.`);
}

async function main() {
    const seededUsers = await seedUsers();

    const pharmacyUser = seededUsers["pharmacy@test.com"];

    await seedPharmacies(pharmacyUser);

    console.log("Seed completed successfully.");
    console.log("");
    console.log("Test accounts:");
    console.log("Pharmacy: pharmacy@test.com / Pharmacy123!");
    console.log("Client:   client@test.com / Client123!");
}

main()
    .catch((error) => {
        console.error("Seed failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });

