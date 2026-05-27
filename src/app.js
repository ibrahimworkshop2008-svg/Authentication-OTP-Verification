import express from 'express'
import authRoute from './route/auth.route.js'
import cookieParser from "cookie-parser";



const app = express()

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api/auth", authRoute)



export default app