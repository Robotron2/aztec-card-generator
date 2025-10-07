// server/utils/fetchAvatar.js
export async function fetchAvatarBuffer ( seed = "anon", gender = "random" ) {
    // Use DiceBear avataaars (PNG output). Seed includes gender to vary output deterministically.
    const safeSeed = encodeURIComponent( `${ seed }-${ gender }` )
    // style can be swapped to other dicebear styles
    const url = `https://avatars.dicebear.com/api/avataaars/${ safeSeed }.png?background=%230f0f0f`

    const res = await fetch( url )
    if ( !res.ok ) {
        throw new Error( `Avatar fetch failed: ${ res.status }` )
    }
    const arrayBuffer = await res.arrayBuffer()
    return Buffer.from( arrayBuffer )
}
