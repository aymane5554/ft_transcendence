import { toast } from "@/components/ui/toast"

export function set_toast(msg: string, option: number) {
	if (!option) {
		toast.add({
            type: "error",
            description: msg,
          })
	} else {
		toast.add({
            type: "success",
            description: msg,
		})
	}
}
