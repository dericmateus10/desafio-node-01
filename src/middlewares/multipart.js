export async function multipart(req, res) {
  const contentType = req.headers['content-type'] || ''
  if (!contentType.startsWith('multipart/form-data')) {
    return
  }

  const chunks = []
  for await (const c of req) chunks.push(c)
  const bodyBuf = Buffer.concat(chunks)

  const m = contentType.match(/boundary=([^;,\s]+)/)
  let boundaryFromHeader = m ? m[1].replace(/['"]/g, '').trim() : null
  if (boundaryFromHeader) boundaryFromHeader = boundaryFromHeader.replace(/^--+/, '')

  const CRLF = Buffer.from('\r\n')
  const firstCRLF = bodyBuf.indexOf(CRLF)
  if (firstCRLF === -1) throw new Error('Multipart body inválido: não há CRLF inicial')
  const firstLine = bodyBuf.slice(0, firstCRLF).toString('utf8')

  if (!firstLine.startsWith('--')) {
    const bodyStrProbe = bodyBuf.toString('utf8')
    const matchLine = bodyStrProbe.match(/(^|\r?\n)--[^\r\n]+/)
    if (!matchLine) throw new Error('Boundary não encontrado no corpo')
  }


  const boundaryLine = firstLine.startsWith('--')
    ? firstLine
    : bodyBuf.toString('utf8').match(/(^|\r?\n)(--[^\r\n]+)/)[2]

  const boundaryCore = boundaryLine.replace(/^--/, '')

  const boundaryLineEnd = boundaryLine + '--'
  const boundarySafe = boundaryLine.replace(/[-/\\^$*+?.()|[\]{}]/g, '\\$&')

  const bodyStr = bodyBuf.toString('utf8')

  const firstBoundaryIdx = bodyStr.indexOf(boundaryLine)
  if (firstBoundaryIdx === -1) throw new Error(`Boundary '${boundaryLine}' not found in body`)
  const trimmed = bodyStr.slice(firstBoundaryIdx)

  const rawParts = trimmed
    .split(new RegExp(`\\r?\\n${boundarySafe}(?:\\r?\\n|$)`))
    .map(s => s.trim())
    .filter(s => s.length > 0 && s !== '--' && s !== boundaryLineEnd)

  if (rawParts.length === 0) throw new Error('Nenhuma parte multipart encontrada')

  req.body = req.body || {}

  for (const part of rawParts) {
    const idx = part.indexOf('\r\n\r\n')
    if (idx === -1) continue
    const rawHeaders = part.slice(0, idx)
    let content = part.slice(idx + 4)

    if (content.endsWith('--')) content = content.slice(0, -2)
    content = content.replace(/\r?\n$/, '')

    const boundaryResidue = new RegExp(`\\r?\\n(?:--)?${boundaryCore}(?:--)?\\r?$`)
    content = content.replace(boundaryResidue, '')

    const headers = rawHeaders.split(/\r\n/).map(h => h.trim()).filter(Boolean)
    const disp = headers.find(h => /^content-disposition:/i.test(h))
    if (!disp) continue

    const nameMatch = disp.match(/name="([^"]+)"/i)
    const filenameMatch = disp.match(/filename="([^"]+)"/i)
    const fieldName = nameMatch ? nameMatch[1] : undefined

    if (filenameMatch) {
      const ct = (headers.find(h => /^content-type:/i.test(h)) || '').split(':')[1]?.trim() || 'application/octet-stream'
      req.file = {
        fieldname: fieldName || 'file',
        originalname: filenameMatch[1],
        mimetype: ct,
        buffer: Buffer.from(content, 'utf8'), // OK para CSV/texto
      }
    } else if (fieldName) {
      req.body[fieldName] = content
    }
  }

  return
}
