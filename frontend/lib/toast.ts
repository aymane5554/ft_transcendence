import { toast } from 'react-toastify'

export function set_toast(msg: string, option: number) {
        if (!option) {
            toast.error(msg, {
                icon: false,
                hideProgressBar: true,
                style: {
                    background: "#D65A40",
                    color: "#fff",
                    fontWeight: 'bold'
                }
            })
        } else {
            toast.success(msg, {
                icon: false,
                hideProgressBar: true,
                style: {
                    background: "#3CC251",
                    color: "#fff",
                    fontWeight: 'bold'
                }
            })
        }
    }
