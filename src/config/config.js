import dotenv from 'dotenv'
dotenv.config()

if(!process.env.MONGODB_URL) {
    throw new Error('MONGODB_URL is not defined in environment variables')
}

if(!process.env.PORT) {
    throw new Error('PORT is not defined in environment variables')
}

if(!process.env.JWT_SECRET){
    throw new Error('JWT is not present in environment variables')
}


if(!process.env.GOOGLE_CLIENT_ID){
    throw new Error('GOOGLE_CLIENT_ID is not present in environment variables')

}
if(!process.env.GOOGLE_CLIENT_SECRET){
    throw new Error('GOOGLE_CLIENT_SECRET is not present in environment variables')

}
if(!process.env.GOOGLE_REFRESH_TOKEN){
    throw new Error('GOOGLE_REFRESH_TOKEN is not present in environment variables')

}
if(!process.env.GOOGLE_USER){
    throw new Error('GOOGLE_USER is not present in environment variables')

}

const config = {
   MONGODB_URL: process.env.MONGODB_URL,
   PORT: process.env.PORT || 3000,
   JWT_SECRET_KEY:process.env.JWT_SECRET,
   GOOGLE_CLIENT_ID:process.env.GOOGLE_CLIENT_ID,
   GOOGLE_CLIENT_SECRET:process.env.GOOGLE_CLIENT_SECRET,
   GOOGLE_REFRESH_TOKEN:process.env.GOOGLE_REFRESH_TOKEN,
   GOOGLE_USER:process.env.GOOGLE_USER
}

export default config