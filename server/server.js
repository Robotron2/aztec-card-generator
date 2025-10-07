// server/index.js
import express from "express"
import mongoose from "mongoose"
import dotenv from "dotenv"
import bodyParser from "body-parser"
import cors from "cors"
import fs from "fs"
import path from "path"

dotenv.config()
import {Profile} from "./models/Profile.js"
import {fetchAvatarBuffer} from "./utils/fetchAvatar.js"
import {createCardImage} from "./utils/canvasGenerator.js"

const PORT = process.env.PORT || 3000
const MONGO = process.env.MONGO_URI || "mongodb://localhost:27017/aztec_profiles"
const SAVE_TO_DISK = ( process.env.SAVE_TO_DISK || "true" ) === "true"

await mongoose.connect( MONGO, {useNewUrlParser: true, useUnifiedTopology: true} )
console.log( "Mongo connected" )

const app = express()
app.use( cors() )
app.use( bodyParser.json( {limit: "5mb"} ) )

// POST generate profile
app.post( "/api/generate-profile", async ( req, res ) => {
    try {
        const {username, xUsername, gender, roles, phrase, archetype, themeColor} = req.body
        if ( !username ) return res.status( 400 ).json( {error: "username required"} )

        // 1) Fetch avatar
        const seed = username
        const avatarBuf = await fetchAvatarBuffer( seed, gender || "random" )

        // 2) Generate card png
        const imageBuf = await createCardImage(
            {name: username, archetype: archetype || "", phrase: phrase || "", themeColor: themeColor || "#7E22CE"},
            xUsername || "",
            avatarBuf
        )

        const base64 = imageBuf.toString( "base64" )

        // 3) Save profile to DB
        const profile = new Profile( {
            username,
            xUsername: xUsername || "",
            gender: gender || "random",
            roles: roles || [],
            phrase: phrase || "",
            archetype: archetype || "",
            themeColor: themeColor || "#7E22CE",
            imageBase64: base64
        } )
        await profile.save()

        // 4) optionally save file to disk for quick preview
        if ( SAVE_TO_DISK ) {
            const imagesDir = path.join( process.cwd(), "images" )
            if ( !fs.existsSync( imagesDir ) ) fs.mkdirSync( imagesDir, {recursive: true} )
            const filePath = path.join( imagesDir, `${ profile._id }.png` )
            fs.writeFileSync( filePath, imageBuf )
        }

        // 5) return id + data uri (careful: large)
        const dataUri = `data:image/png;base64,${ base64 }`
        res.json( {success: true, profileId: profile._id, imageDataUri: dataUri, viewUrl: `/api/profile/${ profile._id }/image`} )
    } catch ( err ) {
        console.error( err )
        res.status( 500 ).json( {error: err.message} )
    }
} )

// GET image for a profile
app.get( "/api/profile/:id/image", async ( req, res ) => {
    try {
        const p = await Profile.findById( req.params.id )
        if ( !p ) return res.status( 404 ).send( "not found" )
        if ( p.imageBase64 ) {
            const buf = Buffer.from( p.imageBase64, "base64" )
            res.setHeader( "Content-Type", "image/png" )
            return res.send( buf )
        }
        res.status( 404 ).send( "no image" )
    } catch ( e ) {
        res.status( 500 ).send( e.message )
    }
} )

app.listen( PORT, () => {
    console.log( `Server listening on ${ PORT }` )
} )
