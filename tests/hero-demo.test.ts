import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { GET } from "@/app/product/demo/en/inbox-v1.mp4/route"

const bytes = readFileSync("content/demo/en/inbox-v1.mp4")
const url = "https://perelai.com/product/demo/en/inbox-v1.mp4"

describe("Hero MP4 delivery", () => {
  it("serves the full, seekable video with metadata before the media data", async () => {
    const response = await GET(new Request(url))
    expect(response.status).toBe(200)
    expect(response.headers.get("content-type")).toBe("video/mp4")
    expect(response.headers.get("accept-ranges")).toBe("bytes")
    expect(Number(response.headers.get("content-length"))).toBe(bytes.length)
    expect(bytes.indexOf("moov")).toBeGreaterThan(0)
    expect(bytes.indexOf("moov")).toBeLessThan(bytes.indexOf("mdat"))
    expect(Buffer.from(await response.arrayBuffer()).equals(bytes)).toBe(true)
  })

  it.each([
    ["0-1", 0, 1],
    ["4096-8191", 4096, 8191],
    ["-100", bytes.length - 100, bytes.length - 1],
    [`${bytes.length - 64}-`, bytes.length - 64, bytes.length - 1],
    [`${bytes.length - 1}-${bytes.length}`, bytes.length - 1, bytes.length - 1],
  ] as const)("returns exactly the requested bytes for %s", async (range, start, end) => {
    const response = await GET(new Request(url, { headers: { Range: `bytes=${range}` } }))
    expect(response.status).toBe(206)
    expect(response.headers.get("content-range")).toBe(`bytes ${start}-${end}/${bytes.length}`)
    expect(Number(response.headers.get("content-length"))).toBe(end - start + 1)
    expect(Buffer.from(await response.arrayBuffer()).equals(bytes.subarray(start, end + 1))).toBe(true)
  })

  it.each([`${bytes.length}-`, "100-10", "-0"])("returns 416 for %s", async (range) => {
    const response = await GET(new Request(url, { headers: { Range: `bytes=${range}` } }))
    expect(response.status).toBe(416)
    expect(response.headers.get("content-range")).toBe(`bytes */${bytes.length}`)
    expect(response.body).toBeNull()
  })
})
