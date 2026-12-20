import { openAsBlob } from "node:fs"
import { join } from "node:path"

// Next's static handler renders a 500 for an unsatisfiable range in standalone
// builds. Serve this versioned clip directly, streaming only the requested slice.
export async function GET(request: Request) {
  const file = await openAsBlob(join(process.cwd(), "content/demo/en/inbox-v1.mp4"))
  const headers = new Headers({
    "Accept-Ranges": "bytes",
    "Content-Type": "video/mp4",
    "Cache-Control": "public, max-age=31536000, immutable",
  })

  // Single ranges cover browser playback. Ignore unsupported range sets and
  // If-Range validators we cannot match by returning the full representation.
  const range = request.method === "GET" && !request.headers.has("if-range")
    ? /^bytes=(\d*)-(\d*)$/i.exec(request.headers.get("range") ?? "")
    : null
  if (range && (range[1] || range[2])) {
    const start = range[1] ? Number(range[1]) : Math.max(0, file.size - Number(range[2]))
    const end = range[1] && range[2] ? Math.min(Number(range[2]), file.size - 1) : file.size - 1
    if (start > end) {
      return new Response(null, {
        status: 416,
        headers: { "Content-Range": `bytes */${file.size}` },
      })
    }
    headers.set("Content-Range", `bytes ${start}-${end}/${file.size}`)
    headers.set("Content-Length", String(end - start + 1))
    return new Response(file.slice(start, end + 1).stream(), { status: 206, headers })
  }

  headers.set("Content-Length", String(file.size))
  return new Response(request.method === "HEAD" ? null : file.stream(), { headers })
}
