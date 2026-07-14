'use client';
import { 
    Pencil, 
    ChevronLeft, 
    ChevronRight, 
    PillBottle, 
    ClipboardList, 
    Syringe 
} from 'lucide-react';
import { jakarta } from './fonts';

const inventoryData = [
  {
    id: 1,
    name: 'Amoxicillin',
    description: 'Capsule, 500mg',
    category: 'Antibiotic',
    status: 'In Stock (340)',
    statusVariant: 'success',
    price: '12.50',
    Icon: PillBottle,
  },
  {
    id: 2,
    name: 'Lisinopril',
    description: 'Tablet, 10mg',
    category: 'ACE Inhibitor',
    status: 'Out of Stock (0)',
    statusVariant: 'danger',
    price: '8.75',
    Icon: ClipboardList,
  },
  {
    id: 3,
    name: 'Insulin Glargine',
    description: 'Injection, 100 units/mL',
    category: 'Antidiabetic',
    status: 'Out of Stock (0)',
    statusVariant: 'neutral',
    price: '85.00',
    Icon: Syringe,
  },
];

export default function ProductTable() {
  return (
    <div className={`w-full h-full flex flex-col justify-between bg-white border border-gray-200 rounded-2xl mt-7 overflow-y-auto ${jakarta.className}`}>
      <table className="w-full text-left border-collapse">
        <thead className='sticky top-0 bg-white z-10'>
          <tr className="border-b border-gray-200">
            <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Product Name</th>
            <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Category</th>
            <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Stock Status</th>
            <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Price (Unit)</th>
            <th className="py-5 px-6 text-xs font-bold text-gray-500 uppercase tracking-wider">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-100">
          {inventoryData.map((item) => (
            <tr key={item.id} className="hover:bg-gray-50 transition-colors">
              <td className="py-4 px-6 flex items-center gap-4">
                <div className="w-12 h-12 bg-gray-100 rounded-xl flex items-center justify-center text-primary">
                  <item.Icon size={24} strokeWidth={2} />
                </div>
                <div>
                  <h2 className="text-[17px] font-bold text-gray-900">{item.name}</h2>
                  <p className="text-sm text-gray-500 font-medium">{item.description}</p>
                </div>
              </td>
              <td className="py-4 px-6">
                <span className="text-gray-700 text-base">{item.category}</span>
              </td>
              <td className="py-4 px-6">
                <span className={`px-4 py-1.5 rounded-full text-sm font-bold w-fit inline-block
                  ${item.statusVariant === 'success' ? 'bg-second text-primary' : ''}
                  ${item.statusVariant === 'danger' ? 'bg-red-100 text-red-800' : ''}
                  ${item.statusVariant === 'neutral' ? 'bg-gray-200 text-gray-700' : ''}
                `}>
                  {item.status}
                </span>
              </td>
              <td className="py-4 px-6">
                <span className="text-gray-700 text-base">{item.price}</span>
              </td>
              <td className="py-4 px-6">
                <button className="text-gray-400 hover:text-primary transition-colors p-2 rounded-lg hover:bg-gray-100">
                  <Pencil size={20} strokeWidth={2.5} />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex items-center justify-between px-6 py-5 border-t border-gray-200 bg-white">
        <span className="text-sm font-semibold text-gray-500">
          Showing 1-3 of 352 items
        </span>
        <div className="flex items-center gap-3">
          <button className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronLeft size={20} />
          </button>
          <button className="p-1.5 text-gray-400 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
            <ChevronRight size={20} />
          </button>
        </div>
      </div>

    </div>
  );
}