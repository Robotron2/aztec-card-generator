import {createCardImage} from "../utils/canvasGenerator.js"

export const generateCard = async ( req, res ) => {
    try {
        const {name, archetype, phrase, themeColor, xUsername} = req.body

        if ( !name || !archetype || !phrase ) {
            return res.status( 400 ).json( {error: "Missing required fields"} )
        }
        const imageBuffer = await createCardImage( {name, archetype, phrase, themeColor, xUsername} )

        res.setHeader( "Content-Type", "image/png" )
        res.send( imageBuffer )
    } catch ( error ) {
        console.error( "Error generating card:", error )
        res.status( 500 ).json( {error: "Failed to generate card"} )
    }
}