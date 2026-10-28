'use client'
import { PieChart, Pie } from 'recharts'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Label, LabelList  } from 'recharts'

interface GraphStatsInterface {
    listedProductsStats: { label: string, total: number }
}

export function SimpleBarChart({ periodStats }: { periodStats: GraphStatsInterface[] }) {
    return (
        <BarChart
            style={{ width: '100%', height: 320 }}
            responsive
            data={periodStats}
            margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
        >
            <CartesianGrid vertical={false} />
            <XAxis dataKey="label" tick={{ fontSize: 8 }} />
            <YAxis width="auto" tick={{ fontSize: 8 }} />
            <Tooltip cursor={false} />
            <Bar dataKey="total" fill="#059669" barSize={20} radius={[6, 6, 0, 0]} activeBar={{ fill: '#064E3B' }} isAnimationActive={true} />
        </BarChart>
    )
}

export function HorizontalBar({ periodStats }: { periodStats: GraphStatsInterface[] }) {
    return (
        <BarChart
            style={{ width: '100%', height: 200 }}
            responsive
            data={periodStats}
            layout="vertical"
            barSize={32}
            margin={{ right: 40 }}
        >
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="label" hide />
            <Tooltip cursor={false} />
            <Bar
                dataKey="total"
                fill="#81f5b9"
                radius={6}
                background={{ radius: 6, fill: '#f0f2f1' }}
            >
                <LabelList dataKey="label" position="insideLeft" fontSize={15} fontWeight={600} />
                <LabelList dataKey="total" position="right" fontSize={15} fontWeight={600} />
            </Bar>
        </BarChart>
    )
}

export function AnalyticsPie({ superadmins, admins, pharmacies, clients }: { superadmins: number, admins: number, pharmacies: number, clients: number }) {
    const data = [
        { name: 'Superadmins', value: superadmins, fill: '#064E3B' },
        { name: 'Admins', value: admins, fill: '#81f5b9' },
        { name: 'Pharmacies', value: pharmacies, fill: '#16a34a' },
        { name: 'Clients', value: clients, fill: '#bfc1c7' },
    ]
    const total = superadmins + admins + pharmacies + clients

    return (
        <PieChart responsive style={{ width: '100%', maxWidth: '300px', aspectRatio: 1 }}>
            <Pie
                data={data}
                dataKey="value"
                nameKey="name"
                outerRadius="80%"
                innerRadius="57%"
                isAnimationActive={true}
            />
            <Label position="center">{`${total} Total Users`}</Label>
            <Tooltip />
        </PieChart>
    )
}