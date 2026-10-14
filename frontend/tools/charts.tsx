'use client'
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'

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

export function AnalyticsPie({superadmins ,admins, pharmacies, clients}: propPieInterface) {
    const data = [
        { name: 'superadmins', value: superadmins },
        { name: 'admins', value: admins },
        { name: 'pharmacies', value: pharmacies },
        { name: 'clients', value: clients },
    ]

    return (
        <div style={{ width: '100%', height: 300 }}>
            <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                    <Pie data={data} dataKey='value' nameKey="name">
                        {data.map((entry, i) => ( <Cell key={entry.name} fill={COLORS[i]} /> ))}
                    </Pie>
                    <Legend />\
                    <Tooltip />
                </PieChart>
            </ResponsiveContainer>
        </div>
  )
}

export function SimpleBarChart({ periodStats }: { periodStats: propBarInterface[] }) {
    return (
        <BarChart
            style={{ width: '100%', height: '100%'}}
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

export function HorizontalBarChart({ periodStats }: { periodStats: propBarInterface[] }) {
    return (
        <BarChart
            style={{ width: '100%', maxWidth: '700px', maxHeight: '70vh', aspectRatio: 1.618 }}
            responsive
            layout='vertical'
            data={periodStats}
            margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
        >
            <CartesianGrid />
            <XAxis type="number" tick={{ fontSize: 8 }} />
            <YAxis type="category" dataKey="label" width="auto" tick={{ fontSize: 8 }} />
            <Tooltip />
            <Bar dataKey="total" fill="#22c55e" barSize={10} radius={[3, 3, 0, 0]} isAnimationActive={true} />
        </BarChart>
    )
}