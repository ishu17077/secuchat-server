import type { Timestamp } from "firebase-admin/firestore"

export default class User {
    constructor(public readonly id: string,
        public readonly name: string,
        public readonly username: string,
        public readonly email: string,
        public readonly publicKeyJwb: string | undefined,
        public readonly photoUrl: string | undefined,
        public readonly active: boolean,
        public readonly lastSeen: Date,
        public readonly notificationTokens: string[]
    ) { }


    public static fromJson(json: Record<string, any>): User {
        return new User(
            json["id"],
            json["name"],
            json["username"],
            json["email"],
            json["public_key_jwb"],
            json["photo_url"],
            json["active"] ?? false,
            (json["last_seen"] as Timestamp).toDate() ?? Date.now(),
            json["notification_tokens"] ?? [],
        )
    }

    public toJson(): Record<string, any> {
        return {
            id: this.id,
            name: this.name,
            username: this.username,
            email: this.email,
            public_key_jwb: this.publicKeyJwb,
            photo_url: this.photoUrl,
            active: this.active,
            last_seen: this.lastSeen,
            notification_tokens: this.notificationTokens
        }
    }
}