import { Injectable, OnModuleInit } from '@nestjs/common'
import * as csv from 'fast-csv'
import { existsSync } from 'fs'
import * as path from 'path'
import { PrismaService } from './prisma.service'

const CSV_FILE = path.resolve(__dirname, '../../prisma/ref-des-medicaments-cnops.csv')
const num = (v?: string) => Number(v) || 0

@Injectable()
export class ProductsSeedService implements OnModuleInit {
    constructor(private prisma: PrismaService) {}

    async onModuleInit() {
        try {
            if (await this.prisma.products.count() > 0)
                return
            if (!existsSync(CSV_FILE)) {
                console.warn(`[PRODUCTS SEED] CSV not found at ${CSV_FILE}, skipping`)
                return
            }

            const rows = await this.readRows()
            const data = rows
                .filter((r) => r.NOM)
                .map((r) => {
                    const is_reimbursable = num(r.TAUX_REMBOURSEMENT?.replace('%', '')) > 0
                    return {
                        name: r.NOM,
                        form: r.FORME || null,
                        dosage: [r.DOSAGE1, r.UNITE_DOSAGE1 !== 'NA' ? r.UNITE_DOSAGE1 : ''].filter(Boolean).join(' ') || null,
                        amm_number: r.CODE || null,
                        ppm_price: num(r.PPV) || num(r.PH) || num(r.PRIX_BR),
                        is_reimbursable,
                        base_remboursement: is_reimbursable ? num(r.PRIX_BR) || null : null,
                        verified: true,
                        category: r.DCI1 || null,
                    }
                })

            const { count } = await this.prisma.products.createMany({ data, skipDuplicates: true })
            console.log(`[PRODUCTS SEED] Seeded ${count} products (${rows.length} csv rows)`)
        } catch (error) {
            console.error('[PRODUCTS SEED ERROR]:', error)
        }
    }

    private readRows(): Promise<Record<string, string>[]> {
        const rows: Record<string, string>[] = []
        return new Promise((resolve, reject) => {
            csv.parseFile(CSV_FILE, { headers: true, trim: true })
                .on('error', reject)
                .on('data', (r) => rows.push(r))
                .on('end', () => resolve(rows))
        })
    }
}
