
import { poppins, inter } from "@/app/fonts";
import { motion } from "framer-motion";
import { Dispatch, SetStateAction } from "react";

interface props
{
    confirmmodal : boolean;
    setConfirmmodal:  Dispatch<SetStateAction<boolean>>;
    func: (id: string) => void;
    id: string,
    setId: Dispatch<SetStateAction<string>>;
}

export default function ConfirmationModal(
    {confirmmodal, setConfirmmodal, func, id, setId} 
    : props)
{


    function resetAndClose() {
        setId('');
        setConfirmmodal(false);
    }

     const handleOk = () => {
        if (id)
        {
          func(id);
          setId('');
        }
        setConfirmmodal(false);
    };

  if (!confirmmodal) return null;

  return (
    <div
      className="h-screen w-screen bg-black/30 z-50 inset-0 fixed backdrop-blur-sm flex justify-center items-center p-4"
      onClick={resetAndClose}
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 8 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.2, ease: 'easeOut' }}
        className={`w-full max-w-xl max-h-[85vh] bg-white border border-gray-300 rounded-3xl flex flex-col ${inter.className}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <h2 className={`text-lg font-semibold ${poppins.className}`}>Confirmation</h2>
          <button onClick={resetAndClose} className="text-gray-400 hover:text-gray-600 text-xl leading-none">
            ×
          </button>
        </div>
        <div className="flex flex-col items-center justify-center px-6 py-4 border-b border-gray-200">
            <h3 className={`text-lg font-semibold ${poppins.className}`}>Are You Sure ?</h3>
            <p className={`text-gray-500 ${inter.className}`}>Please confirm the deletion of the selected product</p>
        </div>
        <div className="flex justify-end gap-3 px-6 2xl:px-8 py-4 border-t border-gray-200 bg-gray-50/50 rounded-b-3xl">
          <button
            onClick={resetAndClose}
            className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold text-gray-600 hover:bg-gray-100 transition-colors cursor-pointer`}
          >
            Cancel
          </button>
          <button
            onClick={handleOk}
            className={`${poppins.className} px-5 py-2.5 rounded-xl text-sm font-semibold bg-tertiary text-white hover:opacity-90 transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed`}
          >
            Confirm
          </button>
      </div>
      </motion.div>
    </div>
  );
}