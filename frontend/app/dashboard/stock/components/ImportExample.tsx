'use client';
import { poppins, inter } from '@/app/fonts';
import { HiOutlineArrowDownTray } from 'react-icons/hi2';

const columns = [
  { key: 'name', hint: 'product name, must match exactly' },
  { key: 'quantity', hint: 'whole number' },
];

const exampleRows: string[][] = [
  ['EUSAPRIM FORT - 1 BOITE 20 COMPRIME', '12'],
  ['DOLIPRANE 1000 MG - 1 BOITE 8 COMPRIME', '40'],
];

const csvText = [columns.map((c) => c.key).join(','), ...exampleRows.map((r) => r.join(','))].join('\n');

export default function ImportExample({ fileType }: { fileType: string }) {
  const isCsv = fileType === 'csv';
  const href = isCsv ? '/samples/products-example.csv' : '/samples/products-example.xlsx';

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-3">
        <label className={`${inter.className} text-sm font-medium text-gray-600`}>
          Example of a valid {isCsv ? '.csv' : '.xlsx'} file
        </label>
        <a
          href={href}
          download
          className={`${poppins.className} flex items-center gap-1.5 text-xs font-semibold text-(--tertiary) hover:opacity-80 transition-opacity`}
        >
          <HiOutlineArrowDownTray size={14} />
          Download example
        </a>
      </div>

      {isCsv ? (
        <pre
          className={`${inter.className} text-xs leading-relaxed bg-(--tertiary) text-gray-100 rounded-xl px-4 py-3 overflow-x-auto whitespace-pre`}
        >
          {csvText}
        </pre>
      ) : (
        <div className="border border-gray-200 rounded-xl overflow-x-auto">
          <table className={`${inter.className} text-xs w-full whitespace-nowrap`}>
            <thead>
              <tr className="bg-(--tertiary) text-white">
                <th className="w-8 px-2 py-2 bg-gray-100 text-gray-400 font-normal border-r border-gray-200"></th>
                {columns.map((c) => (
                  <th key={c.key} className="px-3 py-2 text-left font-semibold">
                    {c.key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {exampleRows.map((row, i) => (
                <tr key={i} className="border-t border-gray-200">
                  <td className="px-2 py-2 text-center bg-gray-100 text-gray-400 border-r border-gray-200">
                    {i + 2}
                  </td>
                  {row.map((cell, j) => (
                    <td key={j} className="px-3 py-2 text-gray-700">
                      {cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-wrap gap-1.5">
        {columns.map((c) => (
          <span
            key={c.key}
            className={`${inter.className} text-[11px] bg-gray-100 text-gray-600 rounded-md px-2 py-1`}
          >
            <span className="font-semibold">{c.key}</span> · {c.hint}
          </span>
        ))}
      </div>

      <p className={`${inter.className} text-xs text-gray-400`}>
        Your file must include the <b>name</b> and <b>quantity</b> columns in the first row. Other columns are fine and can be in any order.
    </p>
    </div>
  );
}