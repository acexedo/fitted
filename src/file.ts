/** Reads the words out of a CV file, here in the browser. */
export async function words(f: File): Promise<string> {
  const b = new Uint8Array(await f.arrayBuffer())
  const pdf = b[0] === 0x25 && b[1] === 0x50, zip = b[0] === 0x50 && b[1] === 0x4b
  if (pdf) {
    const [lib, worker] = await Promise.all([import('pdfjs-dist'), import('pdfjs-dist/build/pdf.worker.min.mjs?url')])
    lib.GlobalWorkerOptions.workerSrc = worker.default
    const doc = await lib.getDocument({ data: b }).promise
    let out = ''
    for (let n = 1; n <= Math.min(doc.numPages, 12); n++) {
      let y: number | undefined, end = 0
      for (const i of (await (await doc.getPage(n)).getTextContent()).items) {
        if (!('str' in i)) continue
        const [, , , , x, at] = i.transform as number[]
        if (y !== undefined && Math.abs(at - y) > Math.max(2, i.height * 0.5)) { if (!out.endsWith('\n')) out += '\n' }
        else if (y !== undefined && x - end > 1.5 && !/\s$/.test(out)) out += x - end > 40 ? '   ' : ' '
        out += i.str; if (i.str.trim()) y = at; end = x + i.width
        if (i.hasEOL && !out.endsWith('\n')) { out += '\n'; y = undefined }
      }
      out += '\n'
    }
    if (out.replace(/\s/g, '').length < 60) throw new Error('This PDF is a picture of text, so it cannot be read. Paste the words instead.')
    /* A long line that carries on in small letters, or after a comma, was one line before the page was laid out. */
    return out.replace(/([^\n]{45,}[^\n.:;])\n(?=[a-z(])/g, '$1 ').replace(/,\s*\n(?=\S)/g, ', ')
  }
  if (zip) {
    const { unzipSync, strFromU8 } = await import('fflate')
    const doc = unzipSync(b, { filter: (x) => x.name === 'word/document.xml' })['word/document.xml']
    if (!doc) throw new Error('This is not a Word document. Use a PDF, a .docx or a text file.')
    const { unescape } = await import('./engine/text.ts')
    return unescape(strFromU8(doc).replace(/<w:tab\/>/g, ' ').replace(/<w:br[^>]*>/g, '\n').replace(/<w:numPr>/g, '').replace(/<\/w:p>/g, '\n').replace(/<[^>]+>/g, ''))
  }
  const t = new TextDecoder().decode(b)
  if (t.includes('\0') || /\.doc$/i.test(f.name)) throw new Error('That kind of file cannot be read. Use a PDF, a .docx or a text file.')
  return t
}
