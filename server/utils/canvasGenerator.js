import {createCanvas, loadImage} from "canvas"
import path from "path"
import {fileURLToPath} from "url"
import {zkPhrases} from "./zkPhrases.js"

const __filename = fileURLToPath( import.meta.url )
const __dirname = path.dirname( __filename )

// Generate random dark background color
function getRandomDarkColor () {
    const hue = Math.floor( Math.random() * 360 )
    const saturation = 30 + Math.random() * 30   // 30–60%
    const lightness = 10 + Math.random() * 20    // 10–30%
    return `hsl(${ hue }, ${ saturation }%, ${ lightness }%)`
}

export const createCardImage = async ( {name, archetype, phrase} ) => {
    const width = 800
    const height = 400
    const canvas = createCanvas( width, height )
    const ctx = canvas.getContext( "2d" )

    // Random background
    ctx.fillStyle = getRandomDarkColor()
    ctx.fillRect( 0, 0, width, height )

    // Glassmorphism overlay
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
    ctx.fillRect( 0, 0, width, height )

    ctx.fillStyle = "rgba(255, 255, 255, 0.2)"
    ctx.fillRect( 20, 20, width - 40, height - 40 )

    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)"
    ctx.lineWidth = 2
    ctx.strokeRect( 20, 20, width - 40, height - 40 )

    // Aztec logo top-left
    const aztecPath = path.join( __dirname, "../assets/aztec.png" ) // rename your uploaded logo to aztec.png and place in /assets
    try {
        const aztecImg = await loadImage( aztecPath )
        ctx.drawImage( aztecImg, 30, 30, 50, 50 )
    } catch ( err ) {
        console.warn( "⚠️ Aztec logo not found at", aztecPath )
    }

    // Duck image (bottom-right translucent)
    const duckPath = path.join( __dirname, "../assets/duck.png" )
    const duckImg = await loadImage( duckPath )
    ctx.globalAlpha = 0.15
    ctx.drawImage( duckImg, width - 200, height - 200, 180, 180 )
    ctx.globalAlpha = 1

    // Name
    ctx.font = "bold 36px Sans-serif"
    ctx.fillStyle = "#c4ff4d" // bright neon green
    ctx.fillText( name, 100, 80 )

    // Archetype
    ctx.font = "italic 24px Sans-serif"
    ctx.fillStyle = "#fff"
    ctx.fillText( archetype, 100, 120 )

    // Phrase
    ctx.font = "20px Sans-serif"
    ctx.fillStyle = "#ddd"
    ctx.fillText( `"${ phrase }"`, 100, 170 )

    // zkPhrases (2 random)
    const shuffled = zkPhrases.sort( () => 0.5 - Math.random() )
    const selected = shuffled.slice( 0, 2 )

    ctx.font = "bold 26px Sans-serif"
    ctx.fillStyle = "#00ffb3"
    ctx.fillText( selected[0], 50, height - 70 )
    if ( selected[1] ) {
        ctx.fillText( selected[1], 50, height - 35 )
    }

    return canvas.toBuffer( "image/png" )
}
