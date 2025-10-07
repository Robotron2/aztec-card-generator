// server/utils/canvasGenerator.js
import {createCanvas, loadImage} from "canvas"
import path from "path"
import {fileURLToPath} from "url"
import {zkPhrases} from "./zkPhrases.js"
import fs from "fs"

const __filename = fileURLToPath( import.meta.url )
const __dirname = path.dirname( __filename )

function wrapText ( ctx, text, maxWidth ) {
    const words = text.split( " " )
    const lines = []
    let cur = ""
    for ( const w of words ) {
        const test = cur ? `${ cur } ${ w }` : w
        if ( ctx.measureText( test ).width > maxWidth && cur ) {
            lines.push( cur )
            cur = w
        } else {
            cur = test
        }
    }
    if ( cur ) lines.push( cur )
    return lines
}

function getRandomAztecishGradient ( ctx, width, height ) {
    const g = ctx.createLinearGradient( 0, 0, width, height )
    const choices = [
        ["#0F0C29", "#302B63", "#24243E"],
        ["#071130", "#1a2b4a", "#2d2a5b"],
        ["#08121b", "#2b2b4f", "#1b1830"]
    ]
    const C = choices[Math.floor( Math.random() * choices.length )]
    g.addColorStop( 0, C[0] )
    g.addColorStop( 0.5, C[1] )
    g.addColorStop( 1, C[2] )
    return g
}

export const createCardImage = async (
    {
        name = "HonkMaster",
        archetype = "Plonk Duck",
        phrase = "Honk if you Plonk",
        themeColor = "#7E22CE"
    } = {},
    xUsername = "",
    avatarBuffer = null
) => {
    const width = 900
    const height = 420
    const canvas = createCanvas( width, height )
    const ctx = canvas.getContext( "2d" )

    // Background gradient
    ctx.fillStyle = getRandomAztecishGradient( ctx, width, height )
    ctx.fillRect( 0, 0, width, height )

    // Subtle overlay
    const grad = ctx.createLinearGradient( 0, 0, width, height )
    grad.addColorStop( 0, "rgba(255,255,255,0.02)" )
    grad.addColorStop( 1, "rgba(0,0,0,0.06)" )
    ctx.fillStyle = grad
    ctx.fillRect( 0, 0, width, height )

    // Glass panel
    ctx.fillStyle = "rgba(255,255,255,0.06)"
    ctx.fillRect( 26, 26, width - 52, height - 52 )

    ctx.strokeStyle = "rgba(255,255,255,0.22)"
    ctx.lineWidth = 2
    ctx.strokeRect( 26, 26, width - 52, height - 52 )

    // Aztec logo top-left (if available)
    try {
        const azPath = path.join( __dirname, "../assets/aztec.png" )
        if ( fs.existsSync( azPath ) ) {
            const azImg = await loadImage( azPath )
            ctx.drawImage( azImg, 40, 36, 64, 64 )
        }
    } catch ( e ) { /* ignore */}

    // Avatar left (circular)
    const avatarSize = 140
    const avatarX = 56
    const avatarY = 100
    if ( avatarBuffer ) {
        try {
            const avatarImg = await loadImage( avatarBuffer )
            // circular clip
            ctx.save()
            ctx.beginPath()
            ctx.arc( avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2, 0, Math.PI * 2 )
            ctx.closePath()
            ctx.clip()
            ctx.drawImage( avatarImg, avatarX, avatarY, avatarSize, avatarSize )
            ctx.restore()

            // avatar border/glow
            ctx.beginPath()
            ctx.arc( avatarX + avatarSize / 2, avatarY + avatarSize / 2, avatarSize / 2 + 4, 0, Math.PI * 2 )
            ctx.strokeStyle = themeColor
            ctx.lineWidth = 3
            ctx.stroke()
        } catch ( e ) {
            // fallback: ignore
        }
    }

    // Duck right (semi-transparent)
    try {
        const duckPath = path.join( __dirname, "../assets/duck.png" )
        if ( fs.existsSync( duckPath ) ) {
            const duckImg = await loadImage( duckPath )
            ctx.save()
            ctx.globalAlpha = 0.18
            ctx.shadowColor = themeColor
            ctx.shadowBlur = 30
            ctx.drawImage( duckImg, width - 220, height - 220, 180, 180 )
            ctx.restore()
            ctx.globalAlpha = 1
        }
    } catch ( e ) { }

    // Content block (to the right of avatar)
    const contentX = avatarX + avatarSize + 30
    const contentMax = width - contentX - 60

    // Name
    ctx.font = "bold 38px Sans-serif"
    ctx.fillStyle = themeColor
    ctx.shadowColor = "rgba(0,0,0,0.4)"
    ctx.shadowBlur = 6
    ctx.fillText( name, contentX, 120 )
    ctx.shadowBlur = 0

    // Archetype
    ctx.font = "italic 22px Sans-serif"
    ctx.fillStyle = "#FFFFFF"
    ctx.fillText( archetype, contentX, 155 )

    // Phrase (wrapped)
    ctx.font = "20px Sans-serif"
    ctx.fillStyle = "#d7d7d7"
    const phraseLines = wrapText( ctx, `"${ phrase }"`, contentMax )
    phraseLines.forEach( ( line, i ) => {
        ctx.fillText( line, contentX, 190 + i * 26 )
    } )

    // Roles badges (below phrase) — draw colored pills
    const badgeY = 190 + phraseLines.length * 26 + 16
    let bx = contentX
    ctx.font = "bold 14px Sans-serif"
    for ( const role of ( Array.isArray( role ) ? role : [] ) ) {
        // placeholder - this loop expects role list; but role list is drawn on frontend too.
    }

    // zkPhrases: pick 2-3 random
    const shuffled = zkPhrases.slice().sort( () => 0.5 - Math.random() )
    const toShow = shuffled.slice( 0, 3 )
    ctx.font = "bold 22px Sans-serif"
    ctx.fillStyle = "#00E5D1"
    let zkY = height - 80
    toShow.forEach( ( p, idx ) => {
        const lines = wrapText( ctx, p, contentMax )
        lines.forEach( ( l, li ) => {
            ctx.fillText( l, contentX, zkY + ( idx * 28 ) + li * 26 )
        } )
    } )

    // xUsername bottom-right
    if ( xUsername ) {
        ctx.font = "bold 18px Sans-serif"
        ctx.fillStyle = "#ffffff"
        const tag = `@${ xUsername }`
        const w = ctx.measureText( tag ).width
        ctx.fillText( tag, width - w - 60, height - 40 )
    }

    // return buffer
    return canvas.toBuffer( "image/png" )
}
