import { Injectable } from '@nestjs/common'

@Injectable()
export class PharmacyAvatarService {
    async deletePharmacyAvatar(ph_avatar_id: string, access_token: string) {
        try {
            await fetch(`${process.env.UPLOAD_URL_TRANS_NETWORK}/file/${ph_avatar_id}`, {
                method: 'DELETE',
                headers: { Cookie: `access_token=${access_token}` },
            })
        } catch(error) {
            console.log("[DELETE PHARMACY AVATAR ERROR]:", error)
        }
    }
}
