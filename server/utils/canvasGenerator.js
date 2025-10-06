// server/utils/canvasGenerator.js
import {createCanvas, loadImage} from "canvas"
import path from "path"
import {fileURLToPath} from "url"

const __filename = fileURLToPath( import.meta.url )
const __dirname = path.dirname( __filename )

export const createCardImage = async ( {name, archetype, phrase, themeColor = "#8e44ad"} ) => {
    const width = 800
    const height = 400
    const canvas = createCanvas( width, height )
    const ctx = canvas.getContext( "2d" )

    // Glassmorphism background
    ctx.fillStyle = "rgba(255, 255, 255, 0.1)"
    ctx.fillRect( 0, 0, width, height )

    ctx.fillStyle = "rgba(255, 255, 255, 0.2)"
    ctx.fillRect( 20, 20, width - 40, height - 40 )

    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)"
    ctx.lineWidth = 2
    ctx.strokeRect( 20, 20, width - 40, height - 40 )

    // Load duck image
    const duckPath = path.join( __dirname, "../assets/duck.png" )
    const duckImg = await loadImage( duckPath )
    ctx.globalAlpha = 0.15
    ctx.drawImage( duckImg, width - 200, height - 200, 180, 180 )
    ctx.globalAlpha = 1

    // Name
    ctx.font = "bold 36px Sans-serif"
    ctx.fillStyle = themeColor
    ctx.fillText( name, 50, 100 )

    // Archetype
    ctx.font = "italic 24px Sans-serif"
    ctx.fillStyle = "#fff"
    ctx.fillText( archetype, 50, 150 )

    // Phrase
    ctx.font = "20px Sans-serif"
    ctx.fillStyle = "#ddd"
    ctx.fillText( `"${ phrase }"`, 50, 220 )

    // Random ZK Stamp
    const zkPhrases = ["Valid Plonk ✅", "Noir Ninja 🥷", "zk-Proven 🧠", "Privacy Maximalist"]
    const randomPhrase = zkPhrases[Math.floor( Math.random() * zkPhrases.length )]
    ctx.font = "bold 22px Sans-serif"
    ctx.fillStyle = "#00ffb3"
    ctx.fillText( randomPhrase, 50, height - 40 )

    return canvas.toBuffer( "image/png" )
}
