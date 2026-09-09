import { prisma } from "../lib/prisma.js";

const pharmacies = [
    {
        name: "Pharmacie Centrale",
        phone: "0522200001",
        city: "Casablanca",
        region: "Casablanca-Settat",
        latitude: 33.5731,
        longitude: -7.5898,
        views: 120,
        standardHours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T14:30:00"),
                    evening_close: new Date("1970-01-01T19:30:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T14:30:00"),
                    evening_close: new Date("1970-01-01T19:30:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T14:30:00"),
                    evening_close: new Date("1970-01-01T19:30:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T14:30:00"),
                    evening_close: new Date("1970-01-01T19:30:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T14:30:00"),
                    evening_close: new Date("1970-01-01T19:30:00"),
                },
                {
                    day_of_week: 5,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: null,
                    evening_close: null,
                },
            ],
        },
    },

    {
        name: "Pharmacie Al Amal",
        phone: "0522200002",
        city: "Casablanca",
        region: "Casablanca-Settat",
        latitude: 33.595,
        longitude: -7.615,
        views: 85,
        standardHours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 5,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: null,
                    evening_close: null,
                },
            ],
        },
    },

    {
        name: "Pharmacie Ibn Sina",
        phone: "0524400001",
        city: "Rabat",
        region: "Rabat-Salé-Kénitra",
        latitude: 33.9716,
        longitude: -6.8498,
        views: 210,
        standardHours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: new Date("1970-01-01T08:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T14:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: new Date("1970-01-01T08:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T14:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: new Date("1970-01-01T08:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T14:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: new Date("1970-01-01T08:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T14:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: new Date("1970-01-01T08:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T14:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 5,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T14:00:00"),
                    evening_open: null,
                    evening_close: null,
                },
            ],
        },
    },

    {
        name: "Pharmacie Atlas",
        phone: "0524400002",
        city: "Marrakech",
        region: "Marrakech-Safi",
        latitude: 31.6295,
        longitude: -7.9811,
        views: 64,
        standardHours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: new Date("1970-01-01T08:30:00"),
                    morning_close: new Date("1970-01-01T12:30:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T20:00:00"),
                },
                {
                    day_of_week: 5,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: null,
                    evening_close: null,
                },
            ],
        },
    },

    {
        name: "Pharmacie Al Wifaq",
        phone: "0524500001",
        city: "Beni Mellal",
        region: "Béni Mellal-Khénifra",
        latitude: 32.3373,
        longitude: -6.3498,
        views: 43,
        standardHours: {
            create: [
                {
                    day_of_week: 0,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T19:00:00"),
                },
                {
                    day_of_week: 1,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T19:00:00"),
                },
                {
                    day_of_week: 2,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T19:00:00"),
                },
                {
                    day_of_week: 3,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T19:00:00"),
                },
                {
                    day_of_week: 4,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: new Date("1970-01-01T15:00:00"),
                    evening_close: new Date("1970-01-01T19:00:00"),
                },
                {
                    day_of_week: 5,
                    morning_open: new Date("1970-01-01T09:00:00"),
                    morning_close: new Date("1970-01-01T13:00:00"),
                    evening_open: null,
                    evening_close: null,
                },
            ],
        },
    },
];

async function main() {
    const existingPharmacies = await prisma.pharmacy.count();

    if (existingPharmacies > 0) {
        console.log("Seed skipped: pharmacies already exist.");
        return;
    }

    for (const pharmacy of pharmacies) {
        await prisma.pharmacy.create({
            data: pharmacy,
        });
    }

    console.log(`Created ${pharmacies.length} pharmacies.`);
}

main()
    .catch((error) => {
        console.error("Seed failed:", error);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });