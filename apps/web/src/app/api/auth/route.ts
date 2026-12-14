import { Auth } from "@auth/core"

const authConfig = {
  secret: process.env.AUTH_SECRET,
  trustHost: true,   // ⭐ ADD THIS LINE
  providers: [],
}

export async function GET(request: Request) {
  return Auth(request, authConfig)
}

export async function POST(request: Request) {
  return Auth(request, authConfig)
}
