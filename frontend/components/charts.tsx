'use client'
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Label, Rectangle  } from 'recharts'

const COLORS = ['#2563eb', '#b91c1c', '#16a34a', '#9ca3af']

interface propPieInterface {
    superadmins: number
    admins: number
    pharmacies: number
    clients: number
}

interface propBarInterface {
    label: string
    total: number
}

export function SimpleBarChart({ periodStats }: { periodStats: propBarInterface[] }) {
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

export function HorizontalBar({ periodStats }: { periodStats: propBarInterface[] }) {
    return (
        <BarChart
            style={{ width: '100%', height: 200 }}
            responsive
            data={periodStats}
            layout="vertical"
            barSize={32}
        >
            <XAxis type="number" hide />
            <YAxis type="category" dataKey="label" hide />
            <Tooltip cursor={false} />
            <Bar
                dataKey="total"
                fill="#81f5b9"
                radius={6}
                background={{ radius: 6, fill: '#f0f2f1' }}
                shape={(props: any) => (
                    <>
                        <Rectangle {...props} />
                        <text
                            x={props.background.x + 10}
                            y={props.y + props.height / 2}
                            dominantBaseline="middle"
                            fontSize={15}
                        >
                            {props.payload.label}
                        </text>
                        <text
                            x={props.background.x + props.background.width - 10}
                            y={props.y + props.height / 2}
                            dominantBaseline="middle"
                            textAnchor="end"
                            fontSize={15}
                            fontWeight={600}
                        >
                            {props.payload.total}
                        </text>
                    </>
                )}
            />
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