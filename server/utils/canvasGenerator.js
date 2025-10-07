// server/utils/canvasGenerator.js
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
    const lightness = 8 + Math.random() * 18     // 8–26%
    return `hsl(${ hue }, ${ saturation }%, ${ lightness }%)`
}

// Simple wrap helper
function wrapText ( ctx, text, maxWidth ) {
    const words = text.split( " " )
    const lines = []
    let cur = ""
    for ( const w of words ) {
        const test = cur ? `${ cur } ${ w }` : w
        const m = ctx.measureText( test ).width
        if ( m > maxWidth && cur ) {
            lines.push( cur )
            cur = w
        } else {
            cur = test
        }
    }
    if ( cur ) lines.push( cur )
    return lines
}

export const createCardImage = async ( {name = "HonkMaster", archetype = "Plonk Duck", phrase = "Honk if you Plonk", themeColor = "#c4ff4d"} = {} ) => {
    const width = 800
    const height = 400
    const canvas = createCanvas( width, height )
    const ctx = canvas.getContext( "2d" )

    // Random background
    ctx.fillStyle = getRandomDarkColor()
    ctx.fillRect( 0, 0, width, height )

    // Subtle gradient overlay for depth
    const grad = ctx.createLinearGradient( 0, 0, width, height )
    grad.addColorStop( 0, "rgba(255,255,255,0.01)" )
    grad.addColorStop( 1, "rgba(0,0,0,0.06)" )
    ctx.fillStyle = grad
    ctx.fillRect( 0, 0, width, height )

    // Glassmorphism panel
    ctx.fillStyle = "rgba(255, 255, 255, 0.08)"
    ctx.fillRect( 20, 20, width - 40, height - 40 )

    ctx.strokeStyle = "rgba(255, 255, 255, 0.35)"
    ctx.lineWidth = 2
    ctx.strokeRect( 20, 20, width - 40, height - 40 )

    // Aztec logo top-left (optional)
    const aztecPath = path.join( __dirname, "../assets/aztec.png" )
    try {
        const aztecImg = await loadImage( aztecPath )
        ctx.drawImage( aztecImg, 30, 30, 50, 50 )
    } catch ( err ) {
        // no-op if logo missing
    }

    // Duck image (bottom-right translucent)
    const duckPath = path.join( __dirname, "../assets/duck.png" )
    try {
        const duckImg = await loadImage( duckPath )
        // subtle glow behind duck
        ctx.save()
        ctx.shadowColor = themeColor
        ctx.shadowBlur = 30
        ctx.globalAlpha = 0.16
        ctx.drawImage( duckImg, width - 220, height - 220, 180, 180 )
        ctx.restore()
        ctx.globalAlpha = 1
    } catch ( err ) {
        // no-op if duck missing
    }

    // Content X (align everything)
    const contentX = 100
    const contentMaxWidth = width - contentX - 60

    // Name
    ctx.font = "bold 42px Sans-serif"
    ctx.fillStyle = themeColor
    ctx.shadowColor = "rgba(0,0,0,0.4)"
    ctx.shadowBlur = 6
    ctx.fillText( name, contentX, 90 )
    ctx.shadowBlur = 0

    // Archetype
    ctx.font = "italic 28px Sans-serif"
    ctx.fillStyle = "#FFFFFF"
    ctx.fillText( archetype, contentX, 132 )

    // Phrase (wrapped)
    ctx.font = "20px Sans-serif"
    ctx.fillStyle = "#CCCCCC"
    const phraseLines = wrapText( ctx, `"${ phrase }"`, contentMaxWidth )
    phraseLines.forEach( ( line, i ) => {
        ctx.fillText( line, contentX, 170 + i * 26 )
    } )

    // zkPhrases (two stacked, aligned to contentX)
    // pick two random, ensure they differ
    let shuffled = zkPhrases.slice().sort( () => 0.5 - Math.random() )
    const selected = shuffled.slice( 0, 2 )

    ctx.font = "bold 28px Sans-serif"
    ctx.fillStyle = "#00E5D1"
    ctx.shadowColor = "rgba(0,0,0,0.35)"
    ctx.shadowBlur = 4
    const zkStartY = height - 80
    selected.forEach( ( p, idx ) => {
        const y = zkStartY + idx * 36
        // wrap long zk phrase across lines if necessary
        const lines = wrapText( ctx, p, contentMaxWidth - 20 )
        lines.forEach( ( l, li ) => {
            ctx.fillText( l, contentX, y + li * 30 )
        } )
    } )
    ctx.shadowBlur = 0

    return canvas.toBuffer( "image/png" )
}
