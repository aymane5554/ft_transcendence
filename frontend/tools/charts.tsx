'use client'
import { PieChart, Pie, Cell, Legend, ResponsiveContainer } from 'recharts'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts'


const COLORS = ['#2563eb', '#b91c1c', '#16a34a', '#9ca3af']

interface propInterface {
    superadmins: number
    admins: number
    pharmacies: number
    clients: number
}

export function AnalyticsPie({superadmins ,admins, pharmacies, clients}: propInterface) {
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

export function SimpleBarChart() {
    const data = [
        { label: 'Jan', total: 40},
        { label: 'Feb', total: 43},
        { label: 'Mar', total: 40},
        { label: 'Apr', total: 40},
        { label: 'May', total: 40},
        { label: 'Jun', total: 40},
        { label: 'Jul', total: 12},
        { label: 'Aug', total: 40},
        { label: 'Sep', total: 31},
        { label: 'Oct', total: 40},
        { label: 'Nov', total: 21},
        { label: 'Dec', total: 40},
    ]

    return (
        <BarChart
            style={{ width: '100%', maxWidth: '700px', maxHeight: '70vh', aspectRatio: 1.618 }}
            responsive
            data={data}
            margin={{ top: 5, right: 0, left: 0, bottom: 5 }}
        >
            <CartesianGrid />
            <XAxis dataKey="label" tick={{ fontSize: 8 }} />
            <YAxis width="auto" tick={{ fontSize: 8 }} />
            <Tooltip />
            <Bar dataKey="total" fill="#22c55e" barSize={10} radius={[3, 3, 0, 0]} isAnimationActive={false} />
        </BarChart>
    )
}
